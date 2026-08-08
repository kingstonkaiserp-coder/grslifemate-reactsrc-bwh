import { useEffect, useState } from "react";
import PaperPixLogo from "../../images/pixlogo.svg";
import PaperPixVideo from "../../images/Paperpix_video.mp4";
import Grs from "../../images/grs_logo.png";
import "./SplashScreen.css";

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 4600);
    const completeTimer = setTimeout(() => onComplete(), 4600);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`splash-overlay ${fadeOut ? "splash-fade-out" : ""}`}>

      {/* 🎥 VIDEO BACKGROUND */}
      <video
        className="splash-video"
        autoPlay
        muted
        loop
        playsInline
      >
        <source src={PaperPixVideo} type="video/mp4" />
      </video>

      {/* ✨ GLOW LAYER */}
      <div className="splash-glow" />

      {/* 🧩 CONTENT */}
      <div className="splash-container">
        <div className="splash-content">
          <img src={PaperPixLogo} alt="PaperPix" className="splash-logo" />

          <h1 className="splash-title text-gradient">
            Welcome To PaperPix
          </h1>

          <div className="splash-dots">
            <span />
            <span />
            <span />
          </div>
        </div>

        <p className="splash-footer">
          Powered by
          <img src={Grs} alt="GRS" className="grs-logo" />
          <span style={{ color: '#25b10c' }}> GR Systems</span>
        </p>
      </div>
    </div>
  );
}
