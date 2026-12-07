import Reveal from "./Reveal";

// Divisor entre seções: o cristal fica em cima da emenda entre duas seções,
// gira e flutua; as linhas laterais "riscam" a partir dele quando entra na tela.
// O giro é uma folha de 36 quadros (18×2) do mesmo cristal 3D do rodapé, pré-renderizada:
// como a pedra tem 6 lados iguais, 60° de giro já fecham o ciclo sem emenda.
// Só usa transform (a placa de vídeo move a imagem; nada é redesenhado).
export default function CrystalDivider() {
  return (
    <div className="crystal-seam" aria-hidden>
      <Reveal className="crystal-divider">
        <span className="crystal-line crystal-line--left" />
        <span className="crystal">
          <span className="crystal__glow" />
          <span className="crystal__float">
            <span className="crystal__sprite">
              <span className="crystal__row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/brand/crystal-spin.webp" alt="" width={4032} height={560} loading="lazy" decoding="async" />
              </span>
            </span>
          </span>
          <span className="crystal__shadow" />
        </span>
        <span className="crystal-line crystal-line--right" />
      </Reveal>
    </div>
  );
}
