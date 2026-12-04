import React from 'react';
import { formatBdt, formatShortDate } from '../../lib/whatsappFormat';
import type { PadReport } from '../../types';

interface OfficialPadSheetProps {
  report: Pick<
    PadReport,
    | 'doc_type'
    | 'doc_date'
    | 'title'
    | 'recipient_block'
    | 'subject_line'
    | 'body'
    | 'meta'
    | 'signatory_name'
    | 'signatory_title'
  >;
  padRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Exact A4 (794x1123px) replica of the IEEE CS PUSBC Official Letterhead Pad.
 * Uses the user's official local logos (/logos/ieee-cs-pusbc.png & /logos/premier-university.jpg)
 * with zero Ref line and zero generator watermark text.
 */
export const OfficialPadSheet: React.FC<OfficialPadSheetProps> = ({ report, padRef }) => {
  const tableRows = report.meta?.table_rows || [];
  const totalIn = tableRows
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);
  const totalOut = tableRows
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);
  const totalPlannedOut = tableRows
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + (r.total_cost != null ? r.total_cost : r.amount), 0);
  const totalVendorDue = Math.max(0, totalPlannedOut - totalOut);
  const hasExtendedCols = tableRows.some((r) => r.total_cost != null || r.qty_rate);

  return (
    <div
      id="official-pad-print-root"
      ref={padRef}
      style={{
        width: '794px',
        minHeight: '1123px',
        backgroundColor: '#ffffff',
        color: '#111111',
        fontFamily: "Georgia, 'Times New Roman', Times, serif",
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Center Subtle Official Watermark */}
      <div
        style={{
          position: 'absolute',
          top: '335px',
          left: '130px',
          right: '130px',
          opacity: 0.055,
          pointerEvents: 'none',
          zIndex: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <img
          src="/logos/ieee-cs-pusbc.png"
          alt=""
          style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
        />
      </div>

      {/* TOP OFFICIAL HEADER */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '28px 44px 14px 44px',
            gap: '16px',
          }}
        >
          {/* Left Official IEEE CS PUSBC Logo */}
          <div style={{ width: '178px', height: '74px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <img
              src="/logos/ieee-cs-pusbc.png"
              alt="IEEE CS PUSBC"
              style={{
                width: '100%',
                height: 'auto',
                objectFit: 'contain',
                transform: 'scale(1.35)',
                transformOrigin: 'center center',
              }}
            />
          </div>

          {/* Center Chapter Title */}
          <div style={{ flex: 1, textAlign: 'left', lineHeight: 1.25 }}>
            <div style={{ fontSize: '16.5px', fontWeight: 700, letterSpacing: '0.5px', color: '#111111' }}>
              IEEE COMPUTER SOCIETY
            </div>
            <div style={{ fontSize: '16.5px', fontWeight: 700, letterSpacing: '0.5px', color: '#111111' }}>
              PREMIER UNIVERSITY
            </div>
            <div style={{ fontSize: '16.5px', fontWeight: 700, letterSpacing: '0.5px', color: '#111111' }}>
              STUDENT BRANCH CHAPTER
            </div>
          </div>

          {/* Right Contact Block */}
          <div
            style={{
              textAlign: 'right',
              fontSize: '11px',
              lineHeight: 1.55,
              color: '#1a1a1a',
              flexShrink: 0,
            }}
          >
            <div>
              <span style={{ color: '#f39c12', fontWeight: 700, marginRight: '5px' }}>☎</span>
              +880-1719142953 (Counselor)
            </div>
            <div>+880-1644238788 (Chair)</div>
            <div>
              <span style={{ color: '#f39c12', fontWeight: 700, marginRight: '5px' }}>✉</span>
              ieeecspusbc@gmail.com
            </div>
            <div>
              <span
                style={{
                  color: '#f39c12',
                  fontWeight: 900,
                  fontFamily: 'Arial, sans-serif',
                  marginRight: '6px',
                }}
              >
                f
              </span>
              IEEECS.PUSBC
            </div>
          </div>
        </div>

        {/* Exact Chamfered Gray-to-Orange Split Divider Bar */}
        <svg viewBox="0 0 794 10" width="794" height="10" style={{ display: 'block' }}>
          <rect x="0" y="3" width="350" height="3" fill="#a8adb3" />
          <polygon points="342,3 352,0 794,0 794,6 342,6" fill="#f39c12" />
        </svg>
      </div>

      {/* DOCUMENT CONTENT BODY */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          padding: '26px 54px 20px 54px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Clean Date Row (No Ref No.) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            fontSize: '11.5px',
            color: '#2c3e50',
            marginBottom: '18px',
          }}
        >
          <div>
            <strong>Date:</strong> {formatShortDate(report.doc_date || new Date().toISOString())}
          </div>
        </div>

        {/* Optional Recipient Block */}
        {report.recipient_block?.trim() && (
          <div
            style={{
              fontSize: '12.5px',
              lineHeight: 1.55,
              whiteSpace: 'pre-line',
              marginBottom: '16px',
              color: '#111111',
            }}
          >
            {report.recipient_block}
          </div>
        )}

        {/* Document Title */}
        {report.title?.trim() && (
          <div
            style={{
              textAlign: report.doc_type === 'official_letter' ? 'left' : 'center',
              fontSize: report.doc_type === 'official_letter' ? '13.5px' : '16px',
              fontWeight: 700,
              textTransform: report.doc_type === 'official_letter' ? 'none' : 'uppercase',
              letterSpacing: report.doc_type === 'official_letter' ? '0px' : '0.5px',
              marginBottom: '12px',
              color: '#111111',
            }}
          >
            {report.title}
          </div>
        )}

        {/* Subject Line */}
        {report.subject_line?.trim() && (
          <div style={{ fontSize: '12.5px', marginBottom: '16px', color: '#111111' }}>
            <strong>Subject:</strong> {report.subject_line}
          </div>
        )}

        {/* Event Report Metadata Grid */}
        {report.doc_type === 'event_report' &&
          (report.meta?.venue || report.meta?.event_date || report.meta?.ieee_attendees) && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px 18px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderLeft: '4px solid #f39c12',
                padding: '10px 14px',
                fontSize: '11.5px',
                marginBottom: '18px',
              }}
            >
              {report.meta.event_date && (
                <div>
                  <strong>Schedule:</strong> {report.meta.event_date}
                </div>
              )}
              {report.meta.venue && (
                <div>
                  <strong>Venue:</strong> {report.meta.venue}
                </div>
              )}
              {report.meta.ieee_attendees && (
                <div>
                  <strong>IEEE Members:</strong> {report.meta.ieee_attendees}
                </div>
              )}
              {report.meta.non_ieee_attendees && (
                <div>
                  <strong>Non-IEEE Participants:</strong> {report.meta.non_ieee_attendees}
                </div>
              )}
            </div>
          )}

        {/* Main Body Copy */}
        <div
          style={{
            fontSize: '12.5px',
            lineHeight: 1.72,
            whiteSpace: 'pre-line',
            textAlign: 'justify',
            color: '#1a1a1a',
            marginBottom: tableRows.length > 0 ? '18px' : '24px',
          }}
        >
          {report.body || 'Start typing your report, meeting minutes, or official notice...'}
        </div>

        {/* Auto-Generated Financial Ledger Table */}
        {tableRows.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '10px',
                fontFamily: 'Arial, Helvetica, sans-serif',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#2c3e50', color: '#ffffff' }}>
                  <th style={{ padding: '6px 6px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '6px 6px', textAlign: 'left' }}>Particulars / Description</th>
                  {hasExtendedCols && (
                    <th style={{ padding: '6px 6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      Qty × Rate
                    </th>
                  )}
                  <th style={{ padding: '6px 6px', textAlign: 'center' }}>Type</th>
                  {hasExtendedCols && (
                    <th style={{ padding: '6px 6px', textAlign: 'right' }}>Total</th>
                  )}
                  <th style={{ padding: '6px 6px', textAlign: 'right' }}>Paid / Recv</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{
                      backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                      borderBottom: '1px solid #e2e8f0',
                    }}
                  >
                    <td style={{ padding: '5px 6px', whiteSpace: 'nowrap' }}>{row.date}</td>
                    <td style={{ padding: '5px 6px' }}>
                      {row.description}
                      {row.holder ? ` [${row.holder}]` : ''}
                    </td>
                    {hasExtendedCols && (
                      <td style={{ padding: '5px 6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {row.qty_rate || '—'}
                      </td>
                    )}
                    <td
                      style={{
                        padding: '5px 6px',
                        textAlign: 'center',
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        color: row.type === 'income' ? '#047857' : '#b91c1c',
                      }}
                    >
                      {row.type}
                    </td>
                    {hasExtendedCols && (
                      <td style={{ padding: '5px 6px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {row.total_cost != null && row.total_cost > 0
                          ? formatBdt(row.total_cost)
                          : '—'}
                      </td>
                    )}
                    <td
                      style={{
                        padding: '5px 6px',
                        textAlign: 'right',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.type === 'income' ? '+' : '-'}
                      {formatBdt(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: '#fffbeb', borderTop: '2px solid #f39c12' }}>
                  <td
                    colSpan={hasExtendedCols ? 5 : 3}
                    style={{ padding: '7px 6px', fontWeight: 700, textAlign: 'right' }}
                  >
                    Received: {formatBdt(totalIn)} &nbsp;|&nbsp; Paid Out: {formatBdt(totalOut)}
                    {totalVendorDue > 0 ? ` | Vendor Due: ${formatBdt(totalVendorDue)}` : ''}
                    &nbsp;|&nbsp; In Fund Now:
                  </td>
                  <td
                    style={{
                      padding: '7px 6px',
                      textAlign: 'right',
                      fontWeight: 800,
                      color: '#111111',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatBdt(totalIn - totalOut)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Clean Signature Block (No Generator Watermark Text) */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: '28px',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ minWidth: '230px' }}>
            <div
              style={{
                borderTop: '1px solid #334155',
                paddingTop: '6px',
                fontSize: '12px',
                lineHeight: 1.45,
              }}
            >
              <strong>{report.signatory_name || 'Sayeed Ibne Saif'}</strong>
              <div style={{ fontSize: '11px', color: '#475569' }}>
                {report.signatory_title || 'Chairperson, IEEE CS PUSBC'}
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748b' }}>
                Premier University, Chattogram
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM OFFICIAL FOOTER (Uses Real Uploaded Official Logos) */}
      <div style={{ position: 'relative', zIndex: 1, paddingBottom: '26px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '14px',
            padding: '0 44px 8px 44px',
          }}
        >
          <img
            src="/logos/premier-university.jpg"
            alt="Premier University"
            style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
          />
          <div style={{ width: '116px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <img
              src="/logos/ieee-cs-pusbc.png"
              alt="IEEE CS PUSBC"
              style={{
                width: '100%',
                height: 'auto',
                objectFit: 'contain',
                transform: 'scale(1.35)',
                transformOrigin: 'center center',
              }}
            />
          </div>
        </div>

        <div
          style={{
            height: '2px',
            backgroundColor: '#a8adb3',
            width: '100%',
            marginBottom: '10px',
          }}
        />

        <div
          style={{
            textAlign: 'center',
            fontSize: '11.5px',
            color: '#111111',
            padding: '0 24px',
          }}
        >
          <strong>Address:</strong> Academic Building #4, Premier University, 44 Hazari Lane,
          Kotwali, Chattogram, Bangladesh
        </div>
      </div>
    </div>
  );
};
