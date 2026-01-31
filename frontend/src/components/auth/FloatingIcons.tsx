"use client";

interface IconConfig {
  name: string;
  className: string;
  style: React.CSSProperties;
  path: React.ReactNode;
}

const icons: IconConfig[] = [
  {
    name: "stethoscope",
    className: "heal-float-icon",
    style: { width: "28px", top: "8%", left: "50%", animationDelay: "0s" },
    path: (
      <>
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
        <circle cx="20" cy="10" r="2" />
      </>
    ),
  },
  {
    name: "pill",
    className: "heal-float-icon",
    style: {
      width: "24px",
      bottom: "12%",
      left: "35%",
      animationDelay: "2s",
      opacity: 0.35,
    },
    path: (
      <>
        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
        <path d="m8.5 8.5 7 7" />
      </>
    ),
  },
  {
    name: "syringe",
    className: "heal-float-icon",
    style: {
      width: "26px",
      bottom: "8%",
      left: "92%",
      animationDelay: "4s",
      opacity: 0.3,
    },
    path: (
      <>
        <path d="m18 2 4 4" />
        <path d="m17 7 3-3" />
        <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" />
        <path d="m9 11 4 4" />
        <path d="m5 19-3 3" />
        <path d="m14 4 6 6" />
      </>
    ),
  },
  {
    name: "heartbeat",
    className: "heal-float-icon",
    style: {
      width: "30px",
      top: "22%",
      left: "88%",
      animationDelay: "3s",
      opacity: 0.35,
    },
    path: (
      <>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
      </>
    ),
  },
  {
    name: "microscope",
    className: "heal-float-icon",
    style: {
      width: "26px",
      top: "5%",
      left: "82%",
      animationDelay: "1s",
      opacity: 0.35,
    },
    path: (
      <>
        <path d="M6 18h8" />
        <path d="M3 22h18" />
        <path d="M14 22a7 7 0 1 0 0-14h-1" />
        <path d="M9 14h2" />
        <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
        <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
      </>
    ),
  },
  {
    name: "dna",
    className: "heal-float-icon",
    style: {
      width: "22px",
      top: "30%",
      left: "42%",
      animationDelay: "5s",
      opacity: 0.3,
    },
    path: (
      <>
        <path d="M2 15c6.667-6 13.333 0 20-6" />
        <path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993" />
        <path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993" />
        <path d="m17 6-2.5-2.5" />
        <path d="m14 8-1-1" />
        <path d="m7 18 2.5 2.5" />
        <path d="m3.5 14.5.5.5" />
        <path d="m20 9 .5.5" />
        <path d="m6.5 12.5 1 1" />
        <path d="m16.5 10.5 1 1" />
        <path d="m10 16 1.5 1.5" />
      </>
    ),
  },
  {
    name: "brain",
    className: "heal-float-icon",
    style: {
      width: "28px",
      top: "10%",
      left: "28%",
      animationDelay: "2.5s",
      opacity: 0.32,
    },
    path: (
      <>
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
        <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
        <path d="M12 5v14" />
        <path d="M8 8h.01" />
        <path d="M16 8h.01" />
        <path d="M8 14h.01" />
        <path d="M16 14h.01" />
      </>
    ),
  },
  {
    name: "atom",
    className: "heal-float-icon",
    style: {
      width: "24px",
      top: "25%",
      left: "10%",
      animationDelay: "3.5s",
      opacity: 0.28,
    },
    path: (
      <>
        <circle cx="12" cy="12" r="1" />
        <path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z" />
        <path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z" />
      </>
    ),
  },
  {
    name: "clipboard",
    className: "heal-float-icon",
    style: {
      width: "22px",
      top: "5%",
      left: "6%",
      animationDelay: "1.5s",
      opacity: 0.32,
    },
    path: (
      <>
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M12 11h4" />
        <path d="M12 16h4" />
        <path d="M8 11h.01" />
        <path d="M8 16h.01" />
      </>
    ),
  },
  {
    name: "testtube",
    className: "heal-float-icon",
    style: {
      width: "20px",
      bottom: "28%",
      left: "15%",
      animationDelay: "6s",
      opacity: 0.3,
    },
    path: (
      <>
        <path d="M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5h0c-1.4 0-2.5-1.1-2.5-2.5V2" />
        <path d="M8.5 2h7" />
        <path d="M14.5 16h-5" />
        <path d="M9.5 10V2" />
      </>
    ),
  },
  {
    name: "thermometer",
    className: "heal-float-icon",
    style: {
      width: "18px",
      top: "48%",
      left: "5%",
      animationDelay: "4.5s",
      opacity: 0.28,
    },
    path: (
      <>
        <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
        <path d="M12 11v1" />
        <path d="M12 15v1" />
      </>
    ),
  },
  {
    name: "bandage",
    className: "heal-float-icon",
    style: {
      width: "24px",
      bottom: "32%",
      left: "85%",
      animationDelay: "2.5s",
      opacity: 0.32,
    },
    path: (
      <>
        <path d="M18.6 9.4c1.7-1.7 1.7-4.3 0-6-.8-.8-1.9-1.2-3-1.2s-2.2.4-3 1.2L3.4 12.6c-1.7 1.7-1.7 4.3 0 6 .8.8 1.9 1.2 3 1.2s2.2-.4 3-1.2l9.2-9.2Z" />
        <path d="m5.5 9.6 8.9 8.9" />
        <path d="M10.2 5 19 13.8" />
        <circle cx="9.5" cy="9.5" r=".5" fill="currentColor" />
        <circle cx="14.5" cy="14.5" r=".5" fill="currentColor" />
        <circle cx="11.5" cy="11.5" r=".5" fill="currentColor" />
        <circle cx="12.5" cy="12.5" r=".5" fill="currentColor" />
      </>
    ),
  },
  {
    name: "medicalcross",
    className: "heal-float-icon",
    style: {
      width: "20px",
      top: "55%",
      left: "78%",
      animationDelay: "5.5s",
      opacity: 0.3,
    },
    path: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" />,
  },
];

export function FloatingIcons() {
  return (
    <>
      {icons.map((icon) => (
        <svg
          key={icon.name}
          className={icon.className}
          viewBox="0 0 24 24"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={icon.style}
        >
          {icon.path}
        </svg>
      ))}
    </>
  );
}
