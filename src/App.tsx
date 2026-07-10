import { ProductFrame } from "./ui/ProductFrame";

export default function App() {
  return (
    <ProductFrame>
      <section className="hero-panel" aria-labelledby="page-title">
        <p className="eyebrow">Pre-publish check</p>
        <h1 id="page-title">Controlla il tuo contenuto prima di pubblicarlo.</h1>
        <p className="lede">
          Brand Guardian ti aiuta a capire se un contenuto rafforza il tuo brand, è troppo generico o va corretto prima di uscire.
        </p>
        <div className="hero-actions">
          <button className="primary-action" type="button">
            Prepara il primo controllo
          </button>
          <p className="microcopy">
            Prima del primo verdetto, calibreremo il Guardian sullo standard del tuo brand.
          </p>
        </div>
      </section>
    </ProductFrame>
  );
}