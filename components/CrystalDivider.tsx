import Reveal from "./Reveal";
import Crystal3D from "./Crystal3D";

// Divisor entre seções: o cristal 3D fica em cima da emenda entre duas seções,
// gira e flutua; as linhas laterais "riscam" a partir dele quando entra na tela.
export default function CrystalDivider() {
  return (
    <div className="crystal-seam" aria-hidden>
      <Reveal className="crystal-divider">
        <span className="crystal-line crystal-line--left" />
        <span className="crystal">
          <span className="crystal__glow" />
          <Crystal3D className="crystal__canvas" />
          <span className="crystal__shadow" />
        </span>
        <span className="crystal-line crystal-line--right" />
      </Reveal>
    </div>
  );
}
