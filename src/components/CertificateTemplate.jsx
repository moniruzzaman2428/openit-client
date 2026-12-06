import { formatLongDate, formatShortDate } from '../utils/certificateUtils';
import QRCode from 'react-qr-code'; // npm install react-qr-code

/**
 * Open IT Institute Certificate (A4 Landscape)
 * Official design + QR Code Verification
 *
 * QR Scan → https://openitinstitute-c8d2d.web.app/verify-certificate?id=XXXX
 */

const LOGO_URL = '/logo.png';
const BOARD_LOGO_URL = '/boardlogo.png';
const SIGNATURE_URL = '/signature.png';

const SANS = "Arial, Helvetica, sans-serif";
const SERIF = "'Times New Roman', Times, serif";
const HAND =
  "'Monotype Corsiva', 'Apple Chancery', 'URW Chancery L', 'Segoe Script', 'Lucida Handwriting', cursive";
const BLACKLETTER =
  "'Old English Text MT', 'Engravers MT', 'Times New Roman', serif";

const hideOnError = (e) => {
  e.currentTarget.style.display = 'none';
};

const Label = ({ x, y, w, size = 12.1, children }) => (
  <text
    x={x}
    y={y}
    fontFamily={SANS}
    fontSize={size}
    fill="#1a1a1a"
    textLength={w}
    lengthAdjust="spacingAndGlyphs"
  >
    {children}
  </text>
);

const Hand = ({
  x,
  y,
  max,
  size = 15.2,
  anchor = 'start',
  fill = '#1c1c1c',
  children,
}) => {
  const text = String(children ?? '');
  const tooLong = text.length * size * 0.42 > max;

  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={HAND}
      fontStyle="italic"
      fontSize={size}
      fill={fill}
      {...(tooLong ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' } : {})}
    >
      {text}
    </text>
  );
};

const Grade = ({ x, y, grade }) => {
  const letter = String(grade).replace(/[+-]$/, '');
  const sign = String(grade).match(/[+-]$/)?.[0];

  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily={SERIF}
      fontWeight="700"
      fontSize="14.5"
      fill="#1c3f9e"
    >
      &ldquo;{letter}
      {sign && (
        <tspan dy="-5.5" fontSize="9.5">
          {sign}
        </tspan>
      )}
      <tspan dy={sign ? 5.5 : 0}>&rdquo;</tspan>
    </text>
  );
};

const ROW_LINES = [231, 254, 277, 300, 324, 347];

const CertificateTemplate = ({ data }) => {
  if (!data) return null;

  // QR Code → Verify page with auto-filled Certificate ID
  const baseVerifyUrl = 'https://openitinstitute-c8d2d.web.app/verify-certificate';
  const qrValue =
    data.verificationUrl ||
    `${baseVerifyUrl}?id=${encodeURIComponent(data.certificateId || '')}`;

  return (
    <div className="certificate-paper">
      <svg
        viewBox="0 0 681 481.5"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`Certificate of ${data.studentName}`}
        style={{ display: 'block' }}
        preserveAspectRatio="xMidYMid meet"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <pattern
            id="cert-watermark"
            width="108"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <g
              fontFamily={SERIF}
              fontStyle="italic"
              fontSize="6.4"
              fill="#e59a5c"
              fillOpacity="0.48"
            >
              <text x="0" y="7">Open IT Institute</text>
              <text x="54" y="7">Open IT Institute</text>
              <text x="27" y="17">Open IT Institute</text>
              <text x="81" y="17">Open IT Institute</text>
            </g>
          </pattern>

          <linearGradient id="cert-g-open" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="88">
            <stop offset="0" stopColor="#ef9d1c" />
            <stop offset="0.55" stopColor="#f4b53e" />
            <stop offset="1" stopColor="#f9d8a2" />
          </linearGradient>
          <linearGradient id="cert-g-it" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="88">
            <stop offset="0" stopColor="#1b4686" />
            <stop offset="1" stopColor="#3f78b9" />
          </linearGradient>
          <linearGradient id="cert-g-inst" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="88">
            <stop offset="0" stopColor="#3b8dd0" />
            <stop offset="1" stopColor="#93cbec" />
          </linearGradient>
        </defs>

        {/* Background */}
        <rect width="681" height="481.5" fill="#fde8d3" />
        <rect width="681" height="481.5" fill="url(#cert-watermark)" />
        <rect
          x="1.5"
          y="1.5"
          width="678"
          height="478.5"
          fill="none"
          stroke="#efc79c"
          strokeWidth="2"
        />

        {/* Title */}
        <text
          x="32"
          y="79"
          fontFamily={SERIF}
          fontSize="98"
          textLength="616"
          lengthAdjust="spacingAndGlyphs"
        >
          <tspan fill="url(#cert-g-open)">Open</tspan>
          <tspan fill="url(#cert-g-it)"> IT</tspan>
          <tspan fill="url(#cert-g-inst)"> Institute</tspan>
        </text>

        {/* Address + Code */}
        <text
          x="225"
          y="94"
          fontFamily={SERIF}
          fontSize="14.2"
          fill="#1a1a1a"
          textLength="232"
          lengthAdjust="spacingAndGlyphs"
        >
          Shantibagh,Kendua,Netrokona
        </text>
        <text
          x="288"
          y="112"
          fontFamily={SERIF}
          fontSize="15.2"
          fill="#1a1a1a"
          textLength="106"
          lengthAdjust="spacingAndGlyphs"
        >
          Code : 58155
        </text>

        {/* Logos */}
        <image
          href={BOARD_LOGO_URL}
          x="132"
          y="72"
          width="70"
          height="80"
          preserveAspectRatio="xMidYMid meet"
          onError={hideOnError}
        />
        <image
          href={LOGO_URL}
          x="472"
          y="76"
          width="70"
          height="66"
          preserveAspectRatio="xMidYMid meet"
          onError={hideOnError}
        />

        {/* Serial No */}
        <text
          x="56"
          y="163"
          fontFamily={SANS}
          fontSize="12.8"
          fill="#1a1a1a"
          textLength="62"
          lengthAdjust="spacingAndGlyphs"
        >
          Serial No:
        </text>
        <text x="126" y="164" fontFamily={SERIF} fontSize="16.5" fill="#1a1a1a">
          {data.certificateId}
        </text>

        {/* Certificate Box */}
        <rect
          x="261"
          y="136"
          width="152"
          height="38"
          fill="#ffffff"
          stroke="#1d9ad6"
          strokeWidth="2.7"
        />
        <text
          x="270"
          y="166"
          fontFamily={BLACKLETTER}
          fontWeight="700"
          fontSize="28.5"
          fill="#b3202a"
          textLength="134"
          lengthAdjust="spacingAndGlyphs"
        >
          Certificate
        </text>

        {/* Underlines */}
        {ROW_LINES.map((y) => (
          <line
            key={y}
            x1="56"
            y1={y}
            x2="608"
            y2={y}
            stroke="#2a2a2a"
            strokeWidth="0.75"
          />
        ))}

        {/* Row 1 - Student Name */}
        <Label x={56} y={228} w={78}>
          Mr./Miss./Mrs.
        </Label>
        <Hand x={155} y={225} max={310}>
          {data.studentName}
        </Hand>

        {/* Row 2 - Father / Mother */}
        <Label x={56} y={251} w={122}>
          Son/Daughter/Wife of
        </Label>
        <Hand x={190} y={248} max={168}>
          {data.fatherName}
        </Hand>
        <Label x={370} y={251} w={52}>
          Mother of
        </Label>
        <Hand x={430} y={248} max={172}>
          {data.motherName}
        </Hand>

        {/* Row 3 - Duration */}
        <Label x={56} y={274} w={186}>
          Was a student of this Centre from
        </Label>
        <Hand x={306} y={271} max={118} anchor="middle">
          {formatLongDate(data.startDate)}
        </Hand>
        <Label x={402} y={274} w={12}>
          to
        </Label>
        <Hand x={478} y={271} max={126} anchor="middle">
          {formatLongDate(data.completionDate)}
        </Hand>

        {/* Row 4 - Course */}
        <Label x={56} y={297} w={168}>
          He/She successfully completed
        </Label>
        <Hand x={380} y={294} max={344} anchor="middle">
          {data.courseName}
        </Hand>

        {/* Row 5 - Performance + Grade */}
        <Label x={56} y={321} w={252}>
          His/Her Performance in the above course was
        </Label>
        <Hand x={343} y={318} max={92} anchor="middle">
          {data.performance}
        </Hand>
        <Label x={408} y={321} w={48}>
          Grade is
        </Label>
        <Grade x={520} y={321} grade={data.grade} />

        {/* Row 6 - Course Includes */}
        <Label x={56} y={344} w={114}>
          This Course includes
        </Label>
        <Hand x={178} y={341} max={426} size={14.2}>
          {data.description}
        </Hand>

        {/* ========== QR CODE ========== */}
        <foreignObject x="42" y="368" width="72" height="72">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            style={{ width: '72px', height: '72px' }}
          >
            <QRCode
              value={qrValue}
              size={68}
              level="M"
              bgColor="#fde8d3"
              fgColor="#1a1a1a"
              style={{ width: '68px', height: '68px' }}
            />
          </div>
        </foreignObject>

        {/* QR Label */}
        <text
          x="78"
          y="452"
          textAnchor="middle"
          fontFamily={SANS}
          fontSize="6.8"
          fill="#5a4a3a"
        >
          Scan to Verify
        </text>

        {/* Footer - Date (moved right a bit for QR) */}
        <text
          x="155"
          y="439"
          fontFamily={SANS}
          fontSize="10.3"
          fill="#1a1a1a"
          textLength="24"
          lengthAdjust="spacingAndGlyphs"
        >
          Date
        </text>
        <text
          x="187"
          y={438}
          fontFamily={HAND}
          fontStyle="italic"
          fontSize="13.2"
          fill="#1c1c1c"
        >
          {formatShortDate(data.issueDate)}
        </text>
        <line
          x1="153"
          y1="442.5"
          x2="255"
          y2="442.5"
          stroke="#2a2a2a"
          strokeWidth="0.7"
        />

        {/* Footer - Controller */}
        <line
          x1="310"
          y1="431"
          x2="434"
          y2="431"
          stroke="#2a2a2a"
          strokeWidth="0.8"
        />
        <text
          x="312"
          y="441"
          fontFamily={SERIF}
          fontSize="9.4"
          fill="#1a1a1a"
          textLength="116"
          lengthAdjust="spacingAndGlyphs"
        >
          Controller of Examinations
        </text>

        {/* Signature + Head of Institute */}
        <image
          href={SIGNATURE_URL}
          x="488"
          y="396"
          width="128"
          height="38"
          preserveAspectRatio="xMidYMid meet"
          onError={hideOnError}
        />
        <text
          x="512"
          y="440"
          fontFamily={SERIF}
          fontSize="7.1"
          fill="#1a1a1a"
          textLength="78"
          lengthAdjust="spacingAndGlyphs"
        >
          Head of the Institute
        </text>
        <text
          x="480"
          y="455"
          fontFamily={SERIF}
          fontSize="10.8"
          fill="#1a1a1a"
          textLength="128"
          lengthAdjust="spacing"
        >
          Open IT Institute
        </text>

        {/* Tiny verification text at very bottom */}
        {(data.certificateId || data.verificationCode) && (
          <text
            x="340.5"
            y="473"
            textAnchor="middle"
            fontFamily={SANS}
            fontSize="5.1"
            fill="#8a6a4a"
          >
            Certificate ID: {data.certificateId}
            {data.verificationCode ? `  |  Code: ${data.verificationCode}` : ''}
          </text>
        )}
      </svg>

      <style>{`
        .certificate-paper {
          width: 100%;
          max-width: 1122px;
          aspect-ratio: 681 / 481.5;
          margin: 0 auto;
          background: #fde8d3;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .certificate-paper svg {
          display: block;
          width: 100%;
          height: 100%;
        }

        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }

          html, body {
            width: 297mm !important;
            height: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: #fff !important;
          }

          body * {
            visibility: hidden !important;
          }

          .certificate-paper,
          .certificate-paper * {
            visibility: visible !important;
          }

          .cert-modal,
          .cert-modal * {
            visibility: visible !important;
            background: transparent !important;
            box-shadow: none !important;
            position: static !important;
            overflow: visible !important;
          }

          .certificate-paper {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            max-width: none !important;
            aspect-ratio: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            background: #fde8d3 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          .certificate-paper svg {
            width: 100% !important;
            height: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CertificateTemplate;