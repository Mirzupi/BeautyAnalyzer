export default function Header() {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl" style={{ borderBottom: "1px solid rgba(196,151,62,0.2)" }}>
      <div className="flex items-center gap-[18px] px-5 py-4 sm:px-8 sm:pt-10 sm:pb-7" style={{ maxWidth: 720, margin: "0 auto", width: "100%" }}>
        {/* Logo */}
        <div className="relative flex-shrink-0">
          <div
            style={{
              width: 72, height: 72,
              background: "hsl(145 40% 95%)",
              borderRadius: 22,
              position: "relative",
            }}
          >
            {/* Gold border */}
            <div style={{
              position: "absolute", inset: -1.5, borderRadius: 23.5,
              background: "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040,#8A6420)",
              zIndex: 0,
            }} />
            <div style={{
              position: "relative", zIndex: 1,
              width: 70, height: 70, borderRadius: 21,
              background: "hsl(145 40% 95%)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="52" height="52" viewBox="0 0 48 48" fill="none">
                <defs>
                  <linearGradient id="gl" x1="0%" y1="0%" x2="100%" y2="100%" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#A07830"/>
                    <stop offset="40%" stopColor="#E8C96A"/>
                    <stop offset="65%" stopColor="#F5E090"/>
                    <stop offset="100%" stopColor="#8A6420"/>
                  </linearGradient>
                </defs>

                {/* Petal 1 — pointing up */}
                <g transform="rotate(0 24 24)">
                  <path d="M24 24 C20 20 20 10 24 7 C28 10 28 20 24 24Z"
                    stroke="url(#gl)" strokeWidth="1.1" fill="none" strokeLinejoin="round"/>
                  <path d="M24 24 L24 7" stroke="url(#gl)" strokeWidth="0.45" opacity="0.65"/>
                  <path d="M22 20 Q20.5 15 21.5 9" stroke="url(#gl)" strokeWidth="0.28" fill="none" opacity="0.55"/>
                  <path d="M26 20 Q27.5 15 26.5 9" stroke="url(#gl)" strokeWidth="0.28" fill="none" opacity="0.55"/>
                </g>

                {/* Petal 2 — pointing lower-left */}
                <g transform="rotate(120 24 24)">
                  <path d="M24 24 C20 20 20 10 24 7 C28 10 28 20 24 24Z"
                    stroke="url(#gl)" strokeWidth="1.1" fill="none" strokeLinejoin="round"/>
                  <path d="M24 24 L24 7" stroke="url(#gl)" strokeWidth="0.45" opacity="0.65"/>
                  <path d="M22 20 Q20.5 15 21.5 9" stroke="url(#gl)" strokeWidth="0.28" fill="none" opacity="0.55"/>
                  <path d="M26 20 Q27.5 15 26.5 9" stroke="url(#gl)" strokeWidth="0.28" fill="none" opacity="0.55"/>
                </g>

                {/* Petal 3 — pointing lower-right */}
                <g transform="rotate(240 24 24)">
                  <path d="M24 24 C20 20 20 10 24 7 C28 10 28 20 24 24Z"
                    stroke="url(#gl)" strokeWidth="1.1" fill="none" strokeLinejoin="round"/>
                  <path d="M24 24 L24 7" stroke="url(#gl)" strokeWidth="0.45" opacity="0.65"/>
                  <path d="M22 20 Q20.5 15 21.5 9" stroke="url(#gl)" strokeWidth="0.28" fill="none" opacity="0.55"/>
                  <path d="M26 20 Q27.5 15 26.5 9" stroke="url(#gl)" strokeWidth="0.28" fill="none" opacity="0.55"/>
                </g>

                {/* Center dot */}
                <circle cx="24" cy="24" r="2" stroke="url(#gl)" strokeWidth="1" fill="none"/>
              </svg>
            </div>
          </div>
        </div>

        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 600, color: "#1E1E1E", letterSpacing: 0.4 }}>
            Kosmetiikkaseula
          </h1>
          <p style={{ fontSize: 12, letterSpacing: "2.8px", textTransform: "uppercase", fontWeight: 500, marginTop: 5 }}>
            <span style={{
              background: "linear-gradient(90deg,#7A5A20,#C8A040,#8A6420)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>
              Clean Beauty Analyzer
            </span>
          </p>
        </div>
      </div>

      {/* Metallic rule */}
      <div style={{
        height: 1,
        background: "linear-gradient(90deg,transparent,#A07830,#E8C96A,#F5E090,#E8C96A,#A07830,transparent)",
        opacity: 0.5,
      }} />
    </header>
  );
}
