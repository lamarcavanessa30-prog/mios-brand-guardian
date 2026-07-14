import { useState } from "react";
import { ProductFrame } from "./ui/ProductFrame";
import { BrandCalibrationFlow } from "./ui/BrandCalibrationFlow";
import { ContentCheckFlow } from "./ui/ContentCheckFlow";
import type { BrandCalibration, ContentCheck } from "./domain/types";

type AppStage = "calibration" | "profile-ready" | "content-check";

export default function App() {
  const [stage, setStage] = useState<AppStage>("calibration");
  const [brandProfile, setBrandProfile] = useState<BrandCalibration | null>(null);
  const [contentCheck, setContentCheck] = useState<ContentCheck | null>(null);

  function handleCalibrationComplete(profile: BrandCalibration) {
    setBrandProfile(profile);
    setContentCheck(null);
    setStage("profile-ready");
  }

  function handleEditCalibration() {
    setStage("calibration");
  }

  function handleStartContentCheck() {
    if (!brandProfile) {
      setStage("calibration");
      return;
    }

    setStage("content-check");
  }

  return (
    <ProductFrame
      activeNavItem={stage === "calibration" ? "calibration" : "new-check"}
      onNewCheck={handleStartContentCheck}
      onCalibration={handleEditCalibration}
    >
      {stage === "calibration" && (
        <BrandCalibrationFlow initialProfile={brandProfile} onComplete={handleCalibrationComplete} />
      )}

      {stage === "profile-ready" && brandProfile && (
        <section className="calibration-complete" aria-labelledby="profile-ready-title">
          <p className="eyebrow">Standard pronto</p>
          <h1 id="profile-ready-title">Brand Guardian e' calibrato.</h1>
          <p className="lede">
            Lo standard di {brandProfile.brandName} e' pronto. Ora puoi preparare il primo contenuto da controllare.
          </p>
          <div className="status-panel" role="status">
            I dati restano nella sessione corrente e non vengono salvati in modo permanente. L'analisi AI, quando configurata, passa solo da endpoint server-side.
          </div>
          <div className="form-actions">
            <button className="primary-action" type="button" onClick={handleStartContentCheck}>
              Prepara nuovo controllo
            </button>
            <button className="secondary-action" type="button" onClick={handleEditCalibration}>
              Modifica calibrazione
            </button>
          </div>
        </section>
      )}

      {stage === "profile-ready" && !brandProfile && (
        <section className="calibration-complete" aria-labelledby="missing-profile-title">
          <p className="eyebrow">Standard mancante</p>
          <h1 id="missing-profile-title">Prima serve una calibrazione.</h1>
          <p className="lede">Torna alla calibrazione per definire lo standard del brand.</p>
          <div className="form-actions">
            <button className="primary-action" type="button" onClick={handleEditCalibration}>
              Torna alla calibrazione
            </button>
          </div>
        </section>
      )}

      {stage === "content-check" && (
        <ContentCheckFlow
          calibration={brandProfile}
          onEditCalibration={handleEditCalibration}
          onComplete={setContentCheck}
        />
      )}

      {contentCheck && stage === "profile-ready" && (
        <p className="sr-only">Ultimo controllo preparato: {contentCheck.id}</p>
      )}
    </ProductFrame>
  );
}
