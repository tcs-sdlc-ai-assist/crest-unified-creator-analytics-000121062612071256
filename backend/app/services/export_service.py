import csv
import datetime as dt
import io
import json
import logging
import os
import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.models.content_item import ContentItem
from app.models.metric_snapshot import MetricSnapshot
from app.schemas.export import ExportResponse
from app.utils.exceptions import ExportGenerationError

logger = logging.getLogger(__name__)


def _parse_date(value: str | None) -> dt.date | None:
    """Parse an ISO date string into a date object, returning None on failure."""
    if value is None:
        return None
    try:
        return dt.date.fromisoformat(value)
    except (ValueError, TypeError):
        return None


async def _gather_export_data(
    db: AsyncSession,
    workspace_id: int,
    start_date: str | None,
    end_date: str | None,
) -> dict:
    """Gather dashboard data for export."""
    parsed_start = _parse_date(start_date)
    parsed_end = _parse_date(end_date)

    # Connections
    conn_stmt = select(Connection).where(Connection.workspace_id == workspace_id)
    conn_result = await db.execute(conn_stmt)
    connections = conn_result.scalars().all()
    connection_ids = [c.id for c in connections]

    # Latest snapshots
    metrics_rows: list[dict] = []
    if connection_ids:
        latest_date_sub = (
            select(
                MetricSnapshot.connection_id,
                func.max(MetricSnapshot.date).label("max_date"),
            )
            .where(MetricSnapshot.connection_id.in_(connection_ids))
            .group_by(MetricSnapshot.connection_id)
            .subquery()
        )

        snap_stmt = (
            select(MetricSnapshot, Connection.platform)
            .join(Connection, MetricSnapshot.connection_id == Connection.id)
            .join(
                latest_date_sub,
                (MetricSnapshot.connection_id == latest_date_sub.c.connection_id)
                & (MetricSnapshot.date == latest_date_sub.c.max_date),
            )
        )
        snap_result = await db.execute(snap_stmt)
        for row in snap_result.all():
            try:
                parsed = json.loads(row.MetricSnapshot.metrics_json)
            except (json.JSONDecodeError, TypeError):
                parsed = {}
            metrics_rows.append({
                "platform": row.platform,
                "date": row.MetricSnapshot.date.isoformat(),
                "followers": parsed.get("followers", 0),
                "views": parsed.get("views", 0),
                "engagement": parsed.get("engagement", 0.0),
                "subscribers": parsed.get("subscribers", 0),
            })

    # Content items
    content_stmt = (
        select(ContentItem, Connection.platform)
        .join(Connection, ContentItem.connection_id == Connection.id)
        .where(Connection.workspace_id == workspace_id)
        .order_by(ContentItem.engagement.desc())
        .limit(50)
    )
    if parsed_start:
        content_stmt = content_stmt.where(ContentItem.date >= parsed_start)
    if parsed_end:
        content_stmt = content_stmt.where(ContentItem.date <= parsed_end)

    content_result = await db.execute(content_stmt)
    content_rows = [
        {
            "title": row.ContentItem.title,
            "platform": row.platform,
            "type": row.ContentItem.type,
            "engagement": row.ContentItem.engagement,
            "url": row.ContentItem.url,
            "date": row.ContentItem.date.isoformat() if row.ContentItem.date else "",
        }
        for row in content_result.all()
    ]

    return {
        "workspace_id": workspace_id,
        "generated_at": dt.datetime.utcnow().isoformat(),
        "metrics": metrics_rows,
        "content": content_rows,
    }


def _generate_csv(data: dict) -> str:
    """Generate CSV content from export data."""
    output = io.StringIO()
    writer = csv.writer(output)

    # Metrics section
    writer.writerow(["Section: Metrics"])
    writer.writerow(["Platform", "Date", "Followers", "Views", "Engagement", "Subscribers"])
    for row in data.get("metrics", []):
        writer.writerow([
            row.get("platform", ""),
            row.get("date", ""),
            row.get("followers", 0),
            row.get("views", 0),
            row.get("engagement", 0.0),
            row.get("subscribers", 0),
        ])

    writer.writerow([])

    # Content section
    writer.writerow(["Section: Top Content"])
    writer.writerow(["Title", "Platform", "Type", "Engagement", "URL", "Date"])
    for row in data.get("content", []):
        writer.writerow([
            row.get("title", ""),
            row.get("platform", ""),
            row.get("type", ""),
            row.get("engagement", 0.0),
            row.get("url", ""),
            row.get("date", ""),
        ])

    return output.getvalue()


def _generate_pdf(data: dict) -> bytes:
    """Generate PDF content from export data using fpdf2."""
    from fpdf import FPDF

    pdf = FPDF()
    pdf.add_page()

    # Title
    pdf.set_font("Helvetica", "B", 16)
    pdf.cell(0, 10, "Crest Dashboard Export", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("Helvetica", size=10)
    pdf.cell(
        0, 8,
        f"Workspace: {data.get('workspace_id', 'N/A')}  |  Generated: {data.get('generated_at', '')}",
        new_x="LMARGIN", new_y="NEXT",
    )
    pdf.ln(4)

    # Metrics table
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "Platform Metrics", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("Helvetica", size=9)

    metrics = data.get("metrics", [])
    if metrics:
        with pdf.table() as table:
            header = table.row()
            for col in ["Platform", "Date", "Followers", "Views", "Engagement", "Subscribers"]:
                header.cell(col)
            for row_data in metrics:
                row = table.row()
                row.cell(str(row_data.get("platform", "")))
                row.cell(str(row_data.get("date", "")))
                row.cell(str(row_data.get("followers", 0)))
                row.cell(str(row_data.get("views", 0)))
                row.cell(str(row_data.get("engagement", 0.0)))
                row.cell(str(row_data.get("subscribers", 0)))
    else:
        pdf.cell(0, 8, "No metrics data available.", new_x="LMARGIN", new_y="NEXT")

    pdf.ln(6)

    # Content table
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "Top Content", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("Helvetica", size=9)

    content = data.get("content", [])
    if content:
        with pdf.table() as table:
            header = table.row()
            for col in ["Title", "Platform", "Type", "Engagement", "Date"]:
                header.cell(col)
            for row_data in content:
                row = table.row()
                row.cell(str(row_data.get("title", ""))[:40])
                row.cell(str(row_data.get("platform", "")))
                row.cell(str(row_data.get("type", "")))
                row.cell(str(row_data.get("engagement", 0.0)))
                row.cell(str(row_data.get("date", "")))
    else:
        pdf.cell(0, 8, "No content data available.", new_x="LMARGIN", new_y="NEXT")

    return bytes(pdf.output())


async def generate_export(
    db: AsyncSession,
    workspace_id: int,
    format: str,
    start_date: str | None = None,
    end_date: str | None = None,
) -> ExportResponse:
    """Generate an export file (CSV or PDF) for a workspace's dashboard data.

    Saves the file to /tmp/ with a UUID filename and returns an
    ExportResponse with the file path.
    """
    try:
        data = await _gather_export_data(db, workspace_id, start_date, end_date)
    except Exception as exc:
        logger.error("Failed to gather export data for workspace %d: %s", workspace_id, exc)
        raise ExportGenerationError(
            detail=f"Failed to gather export data: {exc}",
        ) from exc

    file_id = str(uuid.uuid4())

    try:
        if format == "csv":
            csv_content = _generate_csv(data)
            file_name = f"{file_id}.csv"
            file_path = os.path.join("/tmp", file_name)
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(csv_content)
        elif format == "pdf":
            pdf_bytes = _generate_pdf(data)
            file_name = f"{file_id}.pdf"
            file_path = os.path.join("/tmp", file_name)
            with open(file_path, "wb") as f:
                f.write(pdf_bytes)
        else:
            raise ExportGenerationError(detail=f"Unsupported export format: {format}")
    except ExportGenerationError:
        raise
    except Exception as exc:
        logger.error("Failed to generate %s export for workspace %d: %s", format, workspace_id, exc)
        raise ExportGenerationError(
            detail=f"Failed to generate {format} export: {exc}",
        ) from exc

    logger.info("Generated %s export for workspace %d: %s", format, workspace_id, file_path)

    return ExportResponse(
        file_url=file_path,
        format=format,
        generated_at=dt.datetime.utcnow(),
    )
