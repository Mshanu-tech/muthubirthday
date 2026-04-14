import { useState, useEffect, useRef } from "react";

const COLORS = ["#FF6B9D", "#FFD93D", "#6BCB77", "#4D96FF", "#FF922B", "#CC5DE8", "#20C997"];

function randomBetween(a, b) {
  return a + Math.random() * (b - a);
}

function Confetti() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles = Array.from({ length: 120 }, () => ({
      x: randomBetween(0, canvas.width),
      y: randomBetween(-200, -10),
      r: randomBetween(5, 12),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      speed: randomBetween(2, 5),
      angle: randomBetween(0, 360),
      spin: randomBetween(-3, 3),
      shape: Math.random() > 0.5 ? "rect" : "circle",
      wobble: randomBetween(0, Math.PI * 2),
      wobbleSpeed: randomBetween(0.03, 0.08),
    }));

    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.angle * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        if (p.shape === "rect") {
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.r / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        p.y += p.speed;
        p.angle += p.spin;
        p.wobble += p.wobbleSpeed;
        p.x += Math.sin(p.wobble) * 1.5;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = randomBetween(0, canvas.width);
        }
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}
    />
  );
}

function Firework({ x, y, onDone }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const sparks = Array.from({ length: 32 }, (_, i) => {
      const angle = (i / 32) * Math.PI * 2;
      const speed = randomBetween(3, 8);
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 1,
        r: randomBetween(3, 6),
      };
    });
    let frame = 0;
    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks.forEach((s) => {
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.18;
        s.alpha -= 0.022;
        s.vx *= 0.98;
      });
      frame++;
      if (frame < 80) animId = requestAnimationFrame(draw);
      else onDone && onDone();
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [x, y, onDone]);
  return (
    <canvas
      ref={canvasRef}
      width={window.innerWidth}
      height={window.innerHeight}
      style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none", zIndex: 5 }}
    />
  );
}

function FloatingBalloon({ style, emoji }) {
  return (
    <div
      style={{
        position: "absolute",
        fontSize: 36,
        animation: `floatBalloon ${randomBetween(4, 7).toFixed(1)}s ease-in-out infinite`,
        animationDelay: `${randomBetween(0, 2).toFixed(1)}s`,
        ...style,
      }}
    >
      {emoji}
    </div>
  );
}

const balloons = [
  { top: "5%", left: "5%", emoji: "🎈" },
  { top: "8%", right: "8%", emoji: "🎉" },
  { top: "18%", left: "2%", emoji: "🎊" },
  { top: "12%", right: "3%", emoji: "🎈" },
  { top: "28%", left: "7%", emoji: "⭐" },
  { top: "30%", right: "5%", emoji: "🎂" },
];

const wishes = [
  "🎉 മുത്തു, നിനക്ക് സന്തോഷം നിറഞ്ഞ ഒരു ദിവസം ആശംസിക്കുന്നു 💖",
  "✨ ഈ പുതിയ വയസ്സ് നിനക്ക് വിജയവും സമാധാനവും നൽകട്ടെ!",
  "🎂 നിന്റെ എല്ലാ സ്വപ്നങ്ങളും സഫലമാകട്ടെ 💫",
  "🌟 ജീവിതത്തിൽ എന്നും ചിരിയും സന്തോഷവും നിറഞ്ഞിരിക്കട്ടെ!",
  "💖 ഹാപ്പി ബർത്ത്‌ഡേ മുത്തു! നീ എപ്പോഴും സ്പെഷ്യൽ ആണ്!"
];

const giftEmojis = ["🎁", "🎂", "🎉", "🎊", "🎈", "🌟", "✨", "💫", "🥳", "🎶"];

export default function App() {
  const [firework, setFirework] = useState(null);
  const [wishIndex, setWishIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const [giftEmoji, setGiftEmoji] = useState("🎁");
  const [candles, setCandles] = useState([true, true, true, true, true]);
  const [allOut, setAllOut] = useState(false);
  const [showMsg, setShowMsg] = useState(false);

  const handleScreenTap = (e) => {
    const x = e.clientX || e.touches?.[0]?.clientX || window.innerWidth / 2;
    const y = e.clientY || e.touches?.[0]?.clientY || window.innerHeight / 2;
    setFirework({ x, y, id: Date.now() });
  };

  const cycleWish = () => {
    setWishIndex((i) => (i + 1) % wishes.length);
  };

  const openGift = () => {
    setOpened(true);
    setGiftEmoji(giftEmojis[Math.floor(Math.random() * giftEmojis.length)]);
    setTimeout(() => setOpened(false), 2000);
  };

  const blowCandle = (i) => {
    const next = [...candles];
    next[i] = false;
    setCandles(next);
    if (next.every((c) => !c)) {
      setAllOut(true);
      setShowMsg(true);
      setTimeout(() => setShowMsg(false), 3500);
    }
  };

  const relightCandles = () => {
    setCandles([true, true, true, true, true]);
    setAllOut(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(160deg, #1a0533 0%, #2d0b5e 40%, #0a1a4f 100%)",
        position: "relative",
        overflowX: "hidden",
        fontFamily: "'Segoe UI', sans-serif",
      }}
      onClick={handleScreenTap}
      onTouchStart={handleScreenTap}
    >
      <style>{`
        @keyframes floatBalloon {
          0%, 100% { transform: translateY(0px) rotate(-5deg); }
          50% { transform: translateY(-18px) rotate(5deg); }
        }
        @keyframes pulseGlow {
          0%, 100% { text-shadow: 0 0 20px #FF6B9D, 0 0 40px #FF6B9D; }
          50% { text-shadow: 0 0 35px #FFD93D, 0 0 70px #FFD93D; }
        }
        @keyframes spinStar {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          60% { transform: scale(1.15); }
          80% { transform: scale(0.95); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes shimmer {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes candleFlicker {
          0%, 100% { transform: scaleX(1) scaleY(1); opacity: 1; }
          25% { transform: scaleX(0.8) scaleY(1.2); opacity: 0.8; }
          75% { transform: scaleX(1.2) scaleY(0.9); opacity: 0.9; }
        }
        @keyframes rise {
          from { transform: translateY(60px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeSlide {
          0% { opacity: 0; transform: translateX(-20px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        .wish-text {
          animation: fadeSlide 0.5s ease;
        }
      `}</style>

      <Confetti />
      {firework && (
        <Firework key={firework.id} x={firework.x} y={firework.y} onDone={() => setFirework(null)} />
      )}

      {/* Balloons */}
      {balloons.map((b, i) => (
        <FloatingBalloon key={i} style={b} emoji={b.emoji} />
      ))}

      {/* Stars background */}
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: randomBetween(2, 5),
            height: randomBetween(2, 5),
            borderRadius: "50%",
            background: "#fff",
            top: `${randomBetween(0, 100)}%`,
            left: `${randomBetween(0, 100)}%`,
            animation: `shimmer ${randomBetween(1.5, 3).toFixed(1)}s ease-in-out infinite`,
            animationDelay: `${randomBetween(0, 2).toFixed(1)}s`,
            zIndex: 1,
          }}
        />
      ))}

      {/* Main Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "0 16px 60px",
        }}
      >
        {/* Top Tap hint */}
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 14, letterSpacing: 1 }}>
          ✨ TAP ANYWHERE FOR FIREWORKS ✨
        </p>

        {/* Hero Section */}
        <div style={{ marginTop: 12, textAlign: "center", animation: "rise 0.8s ease" }}>
          <div style={{ fontSize: 64 }}>🎂</div>
          <h1
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: "#FFD93D",
              margin: "8px 0 0",
              letterSpacing: 2,
              animation: "pulseGlow 2.5s ease-in-out infinite",
            }}
          >
            HAPPY
          </h1>
          <h1
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: "#FF6B9D",
              margin: "0 0 4px",
              letterSpacing: 2,
              animation: "pulseGlow 2.5s ease-in-out infinite",
              animationDelay: "0.5s",
            }}
          >
            BIRTHDAY!
          </h1>

          <div
            style={{
              display: "inline-block",
              background: "linear-gradient(135deg, #FF6B9D, #CC5DE8, #4D96FF)",
              borderRadius: 24,
              padding: "10px 36px",
              marginTop: 8,
            }}
          >
            <h2
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: "#fff",
                margin: 0,
                letterSpacing: 4,
                textShadow: "0 2px 12px rgba(0,0,0,0.4)",
              }}
            >
              MUTHU 🎉
            </h2>
          </div>

          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 15, marginTop: 10 }}>
            Celebrating you turning{" "}
            <span style={{ color: "#FFD93D", fontWeight: 700, fontSize: 18 }}>25</span> 🎊
          </p>
        </div>

        {/* Age Badge */}
        <div
          style={{
            marginTop: 24,
            display: "flex",
            gap: 12,
            animation: "bounceIn 0.9s ease 0.3s both",
          }}
        >
          {["💪 Strong", "😎 Cool", "🧠 Smart"].map((tag, i) => (
            <span
              key={i}
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.25)",
                borderRadius: 20,
                padding: "6px 14px",
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Birthday Cake / Candles */}
        <div
          style={{
            marginTop: 32,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 24,
            padding: "24px 28px",
            width: "100%",
            maxWidth: 380,
            textAlign: "center",
            animation: "rise 0.9s ease 0.2s both",
          }}
        >
          <p style={{ color: "#FFD93D", fontWeight: 700, fontSize: 16, marginBottom: 16, margin: "0 0 16px" }}>
            🎂 Blow the Candles!
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
            {candles.map((lit, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); blowCandle(i); }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: lit ? "pointer" : "default",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  padding: 0,
                }}
              >
                {lit && (
                  <div
                    style={{
                      width: 10,
                      height: 16,
                      background: "linear-gradient(#FFD93D, #FF922B)",
                      borderRadius: "50% 50% 10% 10%",
                      animation: "candleFlicker 0.6s ease-in-out infinite",
                      boxShadow: "0 0 8px #FFD93D",
                    }}
                  />
                )}
                {!lit && <div style={{ width: 10, height: 16 }} />}
                <div
                  style={{
                    width: 8,
                    height: 40,
                    background: lit
                      ? "linear-gradient(#FF6B9D, #CC5DE8)"
                      : "rgba(255,255,255,0.3)",
                    borderRadius: 4,
                  }}
                />
                <div style={{ fontSize: 22 }}>🎂</div>
              </button>
            ))}
          </div>

          {showMsg && (
            <div
              style={{
                marginTop: 14,
                color: "#FFD93D",
                fontSize: 18,
                fontWeight: 700,
                animation: "bounceIn 0.5s ease",
              }}
            >
              🎉 Make a Wish, Muthu! 🎉
            </div>
          )}

          {allOut && !showMsg && (
            <button
              onClick={(e) => { e.stopPropagation(); relightCandles(); }}
              style={{
                marginTop: 14,
                background: "linear-gradient(135deg, #FF6B9D, #CC5DE8)",
                border: "none",
                borderRadius: 16,
                padding: "8px 22px",
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              🕯️ Relight Candles
            </button>
          )}

          {!allOut && (
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, marginTop: 10, margin: "10px 0 0" }}>
              Tap each candle to blow it out!
            </p>
          )}
        </div>

        {/* Birthday Wish Card */}
        <div
          style={{
            marginTop: 24,
            background: "linear-gradient(135deg, rgba(255,107,157,0.2), rgba(77,150,255,0.2))",
            border: "1px solid rgba(255,107,157,0.4)",
            borderRadius: 24,
            padding: "24px 22px",
            width: "100%",
            maxWidth: 380,
            textAlign: "center",
            animation: "rise 1s ease 0.4s both",
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 12 }}>💌</div>
          <p className="wish-text" key={wishIndex} style={{ color: "#fff", fontSize: 16, lineHeight: 1.7, margin: "0 0 18px" }}>
            {wishes[wishIndex]}
          </p>
          <button
            onClick={(e) => { e.stopPropagation(); cycleWish(); }}
            style={{
              background: "linear-gradient(135deg, #FF6B9D, #CC5DE8)",
              border: "none",
              borderRadius: 20,
              padding: "10px 28px",
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(255,107,157,0.4)",
            }}
          >
            Next Wish ✨
          </button>
        </div>

        {/* Gift Box */}
        <div
          style={{
            marginTop: 24,
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 24,
            padding: "24px 22px",
            width: "100%",
            maxWidth: 380,
            textAlign: "center",
            animation: "rise 1.1s ease 0.5s both",
          }}
        >
          <p style={{ color: "#FFD93D", fontWeight: 700, fontSize: 16, margin: "0 0 14px" }}>
            🎁 Open Your Gift!
          </p>
          <div
            style={{
              fontSize: opened ? 72 : 56,
              transition: "font-size 0.3s ease",
              animation: opened ? "bounceIn 0.4s ease" : "shimmer 2s ease-in-out infinite",
              display: "block",
              marginBottom: 14,
            }}
          >
            {opened ? giftEmoji : "🎁"}
          </div>
          {opened && (
            <p style={{ color: "#6BCB77", fontWeight: 700, fontSize: 15, margin: "0 0 14px" }}>
              🎊 A surprise just for you!
            </p>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); openGift(); }}
            style={{
              background: "linear-gradient(135deg, #FFD93D, #FF922B)",
              border: "none",
              borderRadius: 20,
              padding: "10px 28px",
              color: "#1a0533",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(255,217,61,0.4)",
            }}
          >
            {opened ? "Open Again 🎁" : "Tap to Open 🎁"}
          </button>
        </div>

        {/* Stats Row */}
        <div
          style={{
            marginTop: 24,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
            width: "100%",
            maxWidth: 380,
            animation: "rise 1.2s ease 0.6s both",
          }}
        >
          {[
            { label: "Years of Awesome", value: "25 🎉", color: "#FF6B9D" },
            { label: "Memories Made", value: "∞ 💫", color: "#4D96FF" },
            { label: "Smiles Given", value: "9999+ 😄", color: "#6BCB77" },
            { label: "Adventures Ahead", value: "Countless 🌏", color: "#FFD93D" },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 18,
                padding: "16px 12px",
                textAlign: "center",
              }}
            >
              <p style={{ color: s.color, fontWeight: 900, fontSize: 18, margin: "0 0 4px" }}>{s.value}</p>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Final Banner */}
        <div
          style={{
            marginTop: 32,
            textAlign: "center",
            animation: "rise 1.3s ease 0.7s both",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 13 }}>
            With lots of love & joy 💖
          </p>
          <p
            style={{
              color: "#FF6B9D",
              fontWeight: 900,
              fontSize: 22,
              marginTop: 4,
              animation: "pulseGlow 2s ease-in-out infinite",
            }}
          >
            Happy Birthday, Muthu! 🌟
          </p>
        </div>
      </div>
    </div>
  );
}