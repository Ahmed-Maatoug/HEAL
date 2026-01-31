"use client";

interface DNAHelixProps {
  variant?: "primary" | "secondary" | "mobile";
}

export function DNAHelix({ variant = "primary" }: DNAHelixProps) {
  if (variant === "secondary") {
    return (
      <div
        className="heal-dna-helix"
        style={{
          right: "620px",
          bottom: "-80px",
          width: "150px",
          height: "35%",
          opacity: 0.3,
          transform: "rotate(20deg)",
          transformOrigin: "bottom right",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 1000"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: "100%", height: "100%" }}
        >
          <defs>
            <linearGradient
              id="dna-gradient-dark"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop
                offset="0%"
                style={{ stopColor: "#1a9a7a", stopOpacity: 0.6 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#2dd4a8", stopOpacity: 0.7 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#1a9a7a", stopOpacity: 0.6 }}
              />
            </linearGradient>
            <linearGradient
              id="dna-gradient-dark-dim"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop
                offset="0%"
                style={{ stopColor: "#1a9a7a", stopOpacity: 0.3 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#2dd4a8", stopOpacity: 0.4 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#1a9a7a", stopOpacity: 0.3 }}
              />
            </linearGradient>
          </defs>
          <g>
            <path
              d="M 50 0 C 85 40, 85 60, 50 100 C 15 140, 15 160, 50 200 C 85 240, 85 260, 50 300 C 15 340, 15 360, 50 400 C 85 440, 85 460, 50 500 C 15 540, 15 560, 50 600 C 85 640, 85 660, 50 700 C 15 740, 15 760, 50 800 C 85 840, 85 860, 50 900 C 15 940, 15 960, 50 1000"
              stroke="url(#dna-gradient-dark)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 50 0 C 15 40, 15 60, 50 100 C 85 140, 85 160, 50 200 C 15 240, 15 260, 50 300 C 85 340, 85 360, 50 400 C 15 440, 15 460, 50 500 C 85 540, 85 560, 50 600 C 15 640, 15 660, 50 700 C 85 740, 85 760, 50 800 C 15 840, 15 860, 50 900 C 85 940, 85 960, 50 1000"
              stroke="url(#dna-gradient-dark-dim)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            {/* Base pairs */}
            {[
              30, 50, 70, 130, 150, 170, 230, 250, 270, 330, 350, 370, 430, 450,
              470, 530, 550, 570, 630, 650, 670, 730, 750, 770, 830, 850, 870,
              930, 950, 970,
            ].map((y, i) => (
              <line
                key={i}
                x1={i % 6 < 3 ? "72" : "28"}
                y1={y}
                x2={i % 6 < 3 ? "28" : "72"}
                y2={y}
                stroke="#2dd4a8"
                strokeWidth="1.5"
                opacity={y % 100 === 50 ? 0.5 : 0.4}
              />
            ))}
            {/* Crossing dots */}
            {[0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((y) => (
              <circle
                key={y}
                cx="50"
                cy={y}
                r="3"
                fill="#2dd4a8"
                opacity="0.5"
              />
            ))}
          </g>
        </svg>
      </div>
    );
  }

  if (variant === "mobile") {
    return (
      <div
        className="heal-dna-helix"
        style={{
          left: "-40px",
          top: "10%",
          width: "180px",
          height: "80%",
          transform: "rotate(15deg)",
          transformOrigin: "center left",
          opacity: 0.6,
          zIndex: 0,
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 1000"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: "100%", height: "100%" }}
        >
          <defs>
            <filter
              id="dna-glow-mobile"
              x="-100%"
              y="-10%"
              width="300%"
              height="120%"
            >
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient
              id="dna-gradient-mobile"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop
                offset="0%"
                style={{ stopColor: "#5de8b5", stopOpacity: 1 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#2dd4a8", stopOpacity: 1 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#5de8b5", stopOpacity: 1 }}
              />
            </linearGradient>
            <linearGradient
              id="dna-gradient-dim-mobile"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop
                offset="0%"
                style={{ stopColor: "#5de8b5", stopOpacity: 0.5 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#2dd4a8", stopOpacity: 0.6 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#5de8b5", stopOpacity: 0.5 }}
              />
            </linearGradient>
          </defs>

          <g filter="url(#dna-glow-mobile)">
            {/* Front strand */}
            <path
              d="M 50 0 C 85 40, 85 60, 50 100 C 15 140, 15 160, 50 200 C 85 240, 85 260, 50 300 C 15 340, 15 360, 50 400 C 85 440, 85 460, 50 500 C 15 540, 15 560, 50 600 C 85 640, 85 660, 50 700 C 15 740, 15 760, 50 800 C 85 840, 85 860, 50 900 C 15 940, 15 960, 50 1000"
              stroke="url(#dna-gradient-mobile)"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            {/* Back strand */}
            <path
              d="M 50 0 C 15 40, 15 60, 50 100 C 85 140, 85 160, 50 200 C 15 240, 15 260, 50 300 C 85 340, 85 360, 50 400 C 15 440, 15 460, 50 500 C 85 540, 85 560, 50 600 C 15 640, 15 660, 50 700 C 85 740, 85 760, 50 800 C 15 840, 15 860, 50 900 C 85 940, 85 960, 50 1000"
              stroke="url(#dna-gradient-dim-mobile)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />

            {/* Base pairs - rungs */}
            {[
              15, 30, 50, 70, 85, 115, 130, 150, 170, 185, 215, 230, 250, 270,
              285, 315, 330, 350, 370, 385, 415, 430, 450, 470, 485, 515, 530,
              550, 570, 585, 615, 630, 650, 670, 685, 715, 730, 750, 770, 785,
              815, 830, 850, 870, 885, 915, 930, 950, 970, 985,
            ].map((y, i) => {
              const isCenter = y % 100 === 50;
              const isNearCenter = y % 100 === 30 || y % 100 === 70;
              const section = Math.floor(y / 100);
              const isRightSide = section % 2 === 0;

              return (
                <line
                  key={i}
                  x1={
                    isRightSide
                      ? isCenter
                        ? "78"
                        : isNearCenter
                          ? "72"
                          : "58"
                      : isCenter
                        ? "22"
                        : isNearCenter
                          ? "28"
                          : "42"
                  }
                  y1={y}
                  x2={
                    isRightSide
                      ? isCenter
                        ? "22"
                        : isNearCenter
                          ? "28"
                          : "42"
                      : isCenter
                        ? "78"
                        : isNearCenter
                          ? "72"
                          : "58"
                  }
                  y2={y}
                  stroke="#5de8b5"
                  strokeWidth="2"
                  opacity={isCenter ? 0.8 : isNearCenter ? 0.7 : 0.6}
                />
              );
            })}

            {/* Glow dots at strand crossings */}
            {[0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((y) => (
              <circle
                key={y}
                cx="50"
                cy={y}
                r="5"
                fill="#5de8b5"
                opacity="0.9"
              />
            ))}
          </g>
        </svg>
      </div>
    );
  }

  // Primary variant with flow animation
  return (
    <>
      <style>{`
        @keyframes dna-flow {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(20%);
          }
        }

        @keyframes dna-glow-pulse {
          0%, 100% {
            filter: drop-shadow(0 0 15px rgba(45, 212, 168, 0.4)) drop-shadow(0 0 30px rgba(45, 212, 168, 0.2));
          }
          50% {
            filter: drop-shadow(0 0 25px rgba(45, 212, 168, 0.6)) drop-shadow(0 0 50px rgba(45, 212, 168, 0.3));
          }
        }

        .heal-dna-container {
          animation: dna-glow-pulse 4s ease-in-out infinite;
        }

        .dna-animate-group {
          animation: dna-flow 8s linear infinite;
        }
      `}</style>
      <div
        className="heal-dna-helix heal-dna-container"
        style={{
          position: "absolute",
          left: "-15px",
          bottom: "0",
          width: "220px",
          height: "80%",
          transform: "rotate(-25deg)",
          transformOrigin: "bottom center",
          perspective: "1000px",
          willChange: "transform",
          zIndex: 1,
          opacity: 0.7,
          overflow: "visible",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 1000"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: "100%", height: "100%", overflow: "visible" }}
        >
          <defs>
            <filter id="dna-glow" x="-100%" y="-10%" width="300%" height="120%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="dna-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                style={{ stopColor: "#5de8b5", stopOpacity: 1 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#2dd4a8", stopOpacity: 1 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#5de8b5", stopOpacity: 1 }}
              />
            </linearGradient>
            <linearGradient
              id="dna-gradient-dim"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop
                offset="0%"
                style={{ stopColor: "#5de8b5", stopOpacity: 0.5 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#2dd4a8", stopOpacity: 0.6 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#5de8b5", stopOpacity: 0.5 }}
              />
            </linearGradient>
          </defs>

          <g filter="url(#dna-glow)" className="dna-animate-group">
            {/* Extended Front strand */}
            <path
              d="M 50 -200 C 85 -160, 85 -140, 50 -100 C 15 -60, 15 -40, 50 0 C 85 40, 85 60, 50 100 C 15 140, 15 160, 50 200 C 85 240, 85 260, 50 300 C 15 340, 15 360, 50 400 C 85 440, 85 460, 50 500 C 15 540, 15 560, 50 600 C 85 640, 85 660, 50 700 C 15 740, 15 760, 50 800 C 85 840, 85 860, 50 900 C 15 940, 15 960, 50 1000"
              stroke="url(#dna-gradient)"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            {/* Extended Back strand */}
            <path
              d="M 50 -200 C 15 -160, 15 -140, 50 -100 C 85 -60, 85 -40, 50 0 C 15 40, 15 60, 50 100 C 85 140, 85 160, 50 200 C 15 240, 15 260, 50 300 C 85 340, 85 360, 50 400 C 15 440, 15 460, 50 500 C 85 540, 85 560, 50 600 C 15 640, 15 660, 50 700 C 85 740, 85 760, 50 800 C 15 840, 15 860, 50 900 C 85 940, 85 960, 50 1000"
              stroke="url(#dna-gradient-dim)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />

            {/* Base pairs - rungs */}
            {[
              -185, -170, -150, -130, -115, -85, -70, -50, -30, -15, 15, 30, 50,
              70, 85, 115, 130, 150, 170, 185, 215, 230, 250, 270, 285, 315,
              330, 350, 370, 385, 415, 430, 450, 470, 485, 515, 530, 550, 570,
              585, 615, 630, 650, 670, 685, 715, 730, 750, 770, 785, 815, 830,
              850, 870, 885, 915, 930, 950, 970, 985,
            ].map((y, i) => {
              const absY = Math.abs(y % 100);
              const isCenter = absY === 50;
              const isNearCenter = absY === 30 || absY === 70;
              const section = Math.floor(y / 100);
              const isRightSide = section % 2 === 0;

              return (
                <line
                  key={i}
                  x1={
                    isRightSide
                      ? isCenter
                        ? "78"
                        : isNearCenter
                          ? "72"
                          : "58"
                      : isCenter
                        ? "22"
                        : isNearCenter
                          ? "28"
                          : "42"
                  }
                  y1={y}
                  x2={
                    isRightSide
                      ? isCenter
                        ? "22"
                        : isNearCenter
                          ? "28"
                          : "42"
                      : isCenter
                        ? "78"
                        : isNearCenter
                          ? "72"
                          : "58"
                  }
                  y2={y}
                  stroke="#5de8b5"
                  strokeWidth="2"
                  opacity={isCenter ? 0.8 : isNearCenter ? 0.7 : 0.6}
                />
              );
            })}

            {/* Glow dots at strand crossings */}
            {[
              -200, -100, 0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000,
            ].map((y) => (
              <circle
                key={y}
                cx="50"
                cy={y}
                r="5"
                fill="#5de8b5"
                opacity="0.9"
              />
            ))}
          </g>
        </svg>
      </div>
    </>
  );
}
