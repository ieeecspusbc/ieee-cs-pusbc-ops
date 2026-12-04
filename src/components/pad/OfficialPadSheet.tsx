import React from 'react';
import { formatBdt, formatShortDate } from '../../lib/whatsappFormat';
import type { PadReport } from '../../types';

/** Inline crisp vector IEEE CS PUSBC logo mark (zero CORS issues during PDF download) */
const IeeeCsLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 282 90" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect x="2" y="2" width="166" height="52" fill="#ffffff" stroke="#111111" strokeWidth="3.5" />
    <rect x="8" y="8" width="154" height="40" fill="#111111" />
    <text
      x="85"
      y="40"
      textAnchor="middle"
      fontFamily="Georgia, 'Times New Roman', serif"
      fontWeight="700"
      fontSize="35"
      fill="#ffffff"
      letterSpacing="2"
    >
      IEEE
    </text>
    {/* CS Orange Circular Emblem */}
    <circle cx="215" cy="28" r="24" fill="#f39c12" />
    <path
      d="M215 10 C225 10 232 18 232 28 C232 38 225 46 215 46 C205 46 198 38 198 28 C198 18 205 10 215 10 Z"
      fill="none"
      stroke="#ffffff"
      strokeWidth="3.2"
    />
    <path d="M215 10 L215 46" stroke="#ffffff" strokeWidth="3.2" />
    <circle cx="215" cy="28" r="5" fill="#ffffff" />
    {/* Bottom Chapter Lockup */}
    <text
      x="2"
      y="70"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="11.2"
      fill="#111111"
      letterSpacing="0.4"
    >
      COMPUTER
    </text>
    <text
      x="2"
      y="83"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="11.2"
      fill="#111111"
      letterSpacing="0.4"
    >
      SOCIETY
    </text>
    <line x1="76" y1="60" x2="76" y2="84" stroke="#111111" strokeWidth="1.8" />
    <line x1="81" y1="60" x2="81" y2="84" stroke="#111111" strokeWidth="1.8" />
    <text
      x="88"
      y="70"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="10.8"
      fill="#111111"
      letterSpacing="0.3"
    >
      PREMIER UNIVERSITY
    </text>
    <text
      x="88"
      y="83"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="10.8"
      fill="#111111"
      letterSpacing="0.3"
    >
      STUDENT BRANCH CHAPTER
    </text>
  </svg>
);

/** Inline crisp Premier University Emblem for bottom-right footer */
const PremierUnivCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="40" r="36" fill="#e8f5e9" stroke="#2e7d32" strokeWidth="2.5" />
    <circle cx="40" cy="40" r="28" fill="#ffffff" stroke="#1565c0" strokeWidth="2" />
    <polygon points="40,16 58,32 52,54 28,54 22,32" fill="#1565c0" opacity="0.9" />
    <text
      x="40"
      y="43"
      textAnchor="middle"
      fontFamily="Georgia, serif"
      fontWeight="700"
      fontSize="16"
      fill="#ffffff"
    >
      PU
    </text>
    <path d="M18 58 Q40 70 62 58" fill="none" stroke="#2e7d32" strokeWidth="3.5" />
  </svg>
);

interface OfficialPadSheetProps {
  report: Pick<
    PadReport,
    | 'doc_type'
    | 'ref_no'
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
 * Uses pure hex colors and inline SVGs for razor-sharp PDF export & print output.
 */
export const OfficialPadSheet: React.FC<OfficialPadSheetProps> = ({ report, padRef }) => {
  const tableRows = report.meta?.table_rows || [];
  const totalIn = tableRows
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);
  const totalOut = tableRows
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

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
      {/* Center Subtle Watermark (matches uploaded official pad) */}
      <div
        style={{
          position: 'absolute',
          top: '390px',
          left: '110px',
          right: '110px',
          opacity: 0.055,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <IeeeCsLogoSvg />
      </div>

      {/* TOP OFFICIAL HEADER */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '34px 44px 18px 44px',
            gap: '16px',
          }}
        >
          {/* Left Logo */}
          <div style={{ width: '164px', flexShrink: 0 }}>
            <IeeeCsLogoSvg />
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
          padding: '28px 54px 20px 54px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Ref No & Date Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11.5px',
            color: '#2c3e50',
            marginBottom: '20px',
            borderBottom: '1px dashed #e2e8f0',
            paddingBottom: '8px',
          }}
        >
          <div>
            <strong>Ref:</strong> {report.ref_no || 'IEEE-CS-PUSBC/2026/001'}
          </div>
          <div>
            <strong>Date:</strong> {formatShortDate(report.doc_date || new Date().toISOString())}
          </div>
        </div>

        {/* Optional Recipient Block (Official Letters / Reports) */}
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

        {/* Auto-Generated Financial Ledger Table (when doc_type is financial_report) */}
        {tableRows.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '11px',
                fontFamily: 'Arial, Helvetica, sans-serif',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#2c3e50', color: '#ffffff' }}>
                  <th style={{ padding: '7px 8px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '7px 8px', textAlign: 'left' }}>Particulars / Description</th>
                  <th style={{ padding: '7px 8px', textAlign: 'center' }}>Type</th>
                  <th style={{ padding: '7px 8px', textAlign: 'right' }}>Amount (BDT)</th>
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
                    <td style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}>{row.date}</td>
                    <td style={{ padding: '6px 8px' }}>{row.description}</td>
                    <td
                      style={{
                        padding: '6px 8px',
                        textAlign: 'center',
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        color: row.type === 'income' ? '#047857' : '#b91c1c',
                      }}
                    >
                      {row.type}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700 }}>
                      {row.type === 'income' ? '+' : '-'}
                      {formatBdt(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: '#fffbeb', borderTop: '2px solid #f39c12' }}>
                  <td colSpan={3} style={{ padding: '8px', fontWeight: 700, textAlign: 'right' }}>
                    Total Income: {formatBdt(totalIn)} &nbsp;|&nbsp; Total Expense:{' '}
                    {formatBdt(totalOut)} &nbsp;|&nbsp; Net Balance:
                  </td>
                  <td
                    style={{
                      padding: '8px',
                      textAlign: 'right',
                      fontWeight: 800,
                      color: '#111111',
                    }}
                  >
                    {formatBdt(totalIn - totalOut)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Signature Block */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: '28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ minWidth: '220px' }}>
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

          <div
            style={{
              fontSize: '10px',
              color: '#94a3b8',
              fontStyle: 'italic',
            }}
          >
            Generated via IEEE CS PUSBC Official Pad Studio
          </div>
        </div>
      </div>

      {/* BOTTOM OFFICIAL FOOTER (Exact match to uploaded PDF) */}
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
          <PremierUnivCrestSvg className="w-11 h-11" />
          <div style={{ width: '98px' }}>
            <IeeeCsLogoSvg />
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
