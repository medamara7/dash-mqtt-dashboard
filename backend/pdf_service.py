import os
import io
import json
import re
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, HRFlowable, KeepTogether
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically compute and draw total page numbers and header/footer decor.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))

        # Footer divider line
        self.setStrokeColor(colors.HexColor("#334155"))
        self.setLineWidth(0.5)
        self.line(36, 36, 576, 36)

        # Footer Text
        footer_text = "TALAN TUNISIA • REAL-TIME MQTT SOC SECURITY INCIDENT REPORT"
        page_str = f"Page {self._pageNumber} of {page_count}"

        self.drawString(36, 24, footer_text)
        self.drawRightString(576, 24, page_str)

        self.restoreState()


def build_pdf_report(alert_dict, markdown_content):
    """
    Programmatically generates a PDF report using ReportLab platypus flowables.
    Returns bytes in an in-memory BytesIO buffer.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom ReportLab Paragraph Styles matching TALAN Corporate Palette
    primary_color = colors.HexColor("#0F172A")
    blue_accent = colors.HexColor("#2563EB")
    pink_accent = colors.HexColor("#EC4899")
    dark_bg = colors.HexColor("#1E293B")
    text_dark = colors.HexColor("#1E293B")
    text_muted = colors.HexColor("#64748B")

    style_title = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.white
    )

    style_subtitle = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#94A3B8")
    )

    style_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=blue_accent,
        spaceBefore=12,
        spaceAfter=6
    )

    style_body = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=text_dark,
        spaceAfter=6
    )

    style_bullet = ParagraphStyle(
        'BulletCustom',
        parent=style_body,
        leftIndent=12,
        firstLineIndent=-8,
        spaceAfter=4
    )

    story = []

    # 1. Header Banner Table
    logo_path = "/home/mohamed-amara/dash/frontend/public/assets/talan_logo.png"
    logo_img = None
    if os.path.exists(logo_path):
        try:
            logo_img = Image(logo_path, width=1.8*inch, height=0.6*inch)
        except Exception as e:
            logo_img = None

    header_text_p = Paragraph(
        "<b>TALAN TUNISIA SOC</b><br/>"
        "<font size=7 color='#EC4899'>REAL-TIME MQTT THREAT DETECTION REPORT</font>",
        style_title
    )

    if logo_img:
        header_table_data = [[logo_img, header_text_p]]
        col_widths = [2.0*inch, 5.5*inch]
    else:
        header_table_data = [[header_text_p]]
        col_widths = [7.5*inch]

    header_table = Table(header_table_data, colWidths=col_widths)
    header_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), primary_color),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 10))

    # 2. Incident Metadata Summary Table
    alert_id = alert_dict.get('id', 'N/A')
    timestamp = alert_dict.get('timestamp', 'N/A')
    attack_type = alert_dict.get('attack_type', 'UNKNOWN')
    confidence = alert_dict.get('confidence', 0.0)
    message_rate = alert_dict.get('message_rate', 0.0)
    auth_fail_rate = alert_dict.get('auth_fail_rate', 0.0)

    meta_data = [
        [
            Paragraph("<b>Incident ID:</b>", style_body), Paragraph(f"#{alert_id}", style_body),
            Paragraph("<b>Target Broker:</b>", style_body), Paragraph("192.168.1.200:1883", style_body)
        ],
        [
            Paragraph("<b>Timestamp:</b>", style_body), Paragraph(str(timestamp), style_body),
            Paragraph("<b>Attack Classification:</b>", style_body), Paragraph(f"<font color='#EF4444'><b>{attack_type}</b></font>", style_body)
        ],
        [
            Paragraph("<b>Model Confidence:</b>", style_body), Paragraph(f"<b>{confidence}%</b>", style_body),
            Paragraph("<b>Message Rate:</b>", style_body), Paragraph(f"{message_rate} msgs/s", style_body)
        ],
        [
            Paragraph("<b>Auth Failure Rate:</b>", style_body), Paragraph(f"{auth_fail_rate} fails/s", style_body),
            Paragraph("<b>Detector Engine:</b>", style_body), Paragraph("Random Forest (12 Features)", style_body)
        ]
    ]

    meta_table = Table(meta_data, colWidths=[1.3*inch, 2.4*inch, 1.4*inch, 2.4*inch])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#CBD5E1")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0, 0), (-1, -1), 5),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 12))

    # 3. Parse Markdown AI Report Content into ReportLab Flowables
    lines = markdown_content.split('\n')
    in_table = False
    table_rows = []

    for line in lines:
        line_str = line.strip()
        if not line_str:
            continue

        # Markdown Section Headers
        if line_str.startswith('# '):
            title = line_str.replace('# ', '').strip()
            story.append(Paragraph(title.upper(), style_heading))
            story.append(HRFlowable(width="100%", thickness=1, color=blue_accent, spaceBefore=2, spaceAfter=6))
            continue
        elif line_str.startswith('## '):
            title = line_str.replace('## ', '').strip()
            story.append(Paragraph(title, style_heading))
            continue
        elif line_str.startswith('### '):
            title = line_str.replace('### ', '').strip()
            story.append(Paragraph(title, style_heading))
            continue

        # Markdown Bullet points
        if line_str.startswith('- ') or line_str.startswith('* ') or line_str.startswith('- [ ] ') or line_str.startswith('- [x] '):
            clean_bullet = re.sub(r'^[-*]\s+(\[[ x]\]\s+)?', '', line_str)
            formatted_bullet = clean_text_for_reportlab(clean_bullet)
            story.append(Paragraph(f"• {formatted_bullet}", style_bullet))
            continue

        # Table rows in markdown
        if line_str.startswith('|'):
            if '---' in line_str:
                continue
            cells = [c.strip() for c in line_str.split('|')[1:-1]]
            if cells:
                table_rows.append(cells)
            continue
        elif table_rows:
            # End of markdown table, flush flowable table
            render_markdown_table(story, table_rows, style_body)
            table_rows = []

        # Standard paragraph text
        formatted_p = clean_text_for_reportlab(line_str)
        story.append(Paragraph(formatted_p, style_body))

    if table_rows:
        render_markdown_table(story, table_rows, style_body)

    story.append(Spacer(1, 10))

    # 4. 12-Feature Extracted Telemetry Schema Breakdown Table
    story.append(Paragraph("12-FEATURE ML TELEMETRY VECTOR SNAPSHOT", style_heading))
    story.append(HRFlowable(width="100%", thickness=1, color=pink_accent, spaceBefore=2, spaceAfter=6))

    features = alert_dict.get('features', {})
    feature_schema_names = [
        'messages_per_second',
        'messages_per_minute',
        'payload_size',
        'connected_clients',
        'client_count_change',
        'client_change_per_second',
        'sys_messages_change',
        'sys_messages_per_second',
        'sys_bytes_change',
        'sys_bytes_per_second',
        'auth_attempts_per_second',
        'auth_failures_per_second'
    ]

    feature_table_data = [
        [
            Paragraph("<b>#</b>", style_body),
            Paragraph("<b>Feature Metric Name</b>", style_body),
            Paragraph("<b>Recorded Value</b>", style_body),
            Paragraph("<b>Schema Unit</b>", style_body)
        ]
    ]

    units = {
        'messages_per_second': 'msgs/s',
        'messages_per_minute': 'msgs/min',
        'payload_size': 'bytes',
        'connected_clients': 'count',
        'client_count_change': 'delta',
        'client_change_per_second': 'rate/s',
        'sys_messages_change': 'delta',
        'sys_messages_per_second': 'msgs/s',
        'sys_bytes_change': 'bytes',
        'sys_bytes_per_second': 'B/s',
        'auth_attempts_per_second': 'attempts/s',
        'auth_failures_per_second': 'failures/s'
    }

    for idx, fname in enumerate(feature_schema_names, 1):
        val = features.get(fname, 0.0)
        formatted_val = f"{val:.2f}" if isinstance(val, (int, float)) else str(val)
        unit_str = units.get(fname, 'value')

        feature_table_data.append([
            Paragraph(str(idx), style_body),
            Paragraph(f"<code>{fname}</code>", style_body),
            Paragraph(f"<b>{formatted_val}</b>", style_body),
            Paragraph(unit_str, style_body)
        ])

    feat_table = Table(feature_table_data, colWidths=[0.5*inch, 3.4*inch, 1.8*inch, 1.8*inch])
    feat_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1E293B")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('PADDING', (0, 0), (-1, -1), 4),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")])
    ]))

    story.append(feat_table)

    # Build PDF using NumberedCanvas
    doc.build(story, canvasmaker=NumberedCanvas)
    buffer.seek(0)
    return buffer.getvalue()


def clean_text_for_reportlab(text):
    """
    Converts markdown bold/code tags into ReportLab compatible HTML markup.
    """
    text = text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    # Restore basic HTML formatting
    text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
    text = re.sub(r'`(.*?)`', r'<font face="Courier">\1</font>', text)
    return text


def render_markdown_table(story, rows, style):
    if not rows:
        return
    table_data = []
    for row in rows:
        row_cells = [Paragraph(clean_text_for_reportlab(cell), style) for cell in row]
        table_data.append(row_cells)

    t = Table(table_data, colWidths=[7.5 * inch / len(rows[0])] * len(rows[0]))
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('PADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t)
    story.append(Spacer(1, 6))
