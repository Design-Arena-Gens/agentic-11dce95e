"use client";

import { useMemo, useState } from "react";

type Inputs = {
  titulo: string;
  nicho: string;
  publico: string;
  duracaoMin: number;
  tom: string;
  ritmo: string;
  idioma: string;
  chamadasAcoes: boolean;
};

type Scene = {
  id: number;
  titulo: string;
  descricao: string;
  narracao: string;
  imagemPrompt: {
    midjourney: string;
    sdxl: string;
  };
  sfxPrompt: string;
  musicaPrompt: string;
  animacaoPrompt: {
    runway: string;
    pika: string;
  };
};

type Output = {
  sinopse: string;
  pauta: string[];
  estruturaVideo: string[];
  ganchoInicial: string;
  encerramento: string;
  trilhaGeralPrompt: string;
  cenas: Scene[];
};

function clampScenesByDuration(mins: number): number {
  if (!mins || Number.isNaN(mins)) return 8;
  const base = Math.max(1, Math.round(mins));
  if (base <= 3) return 4;
  if (base <= 6) return 8;
  if (base <= 10) return 12;
  if (base <= 15) return 16;
  if (base <= 25) return 20;
  return 24;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function generate(outputInputs: Inputs): Output {
  const { titulo, nicho, publico, duracaoMin, tom, ritmo, idioma, chamadasAcoes } =
    outputInputs;

  const numCenas = clampScenesByDuration(duracaoMin);
  const foco = `${nicho || "conte?do"} para ${publico || "audi?ncia ampla"}`;
  const estiloNarrativa = `${tom || "informativo"}, ritmo ${ritmo || "din?mico"}`;

  const sinopse = `Um v?deo em ${idioma || "pt-BR"} sobre "${titulo}", com foco em ${foco}. O tom ? ${estiloNarrativa}, buscando reten??o elevada para monetiza??o no YouTube.`;
  const pauta = [
    "Contexto e gancho",
    "Tese/Promessa",
    "Desenvolvimento em blocos claros",
    "Exemplos visuais e compara??es",
    "Recapitula??o e CTA",
  ];
  const estruturaVideo = [
    "Abertura com gancho forte (0-15s)",
    "Apresenta??o da proposta de valor",
    "Blocos tem?ticos crescentes",
    "Cl?max com insight surpreendente",
    "Encerramento com CTA e pr?xima jornada",
  ];

  const ganchoInicial = `Se voc? ${publico || "assiste"} ${nicho || "este tema"}, o que vou revelar sobre "${titulo}" pode mudar sua forma de ver ${nicho || "o assunto"}. Fica at? o final.`;
  const encerramento = `Curtiu? Deixe o like, inscreva-se e comente o que quer ver no pr?ximo v?deo sobre ${nicho || "o tema"}. Links ?teis na descri??o.`;

  const trilhaGeralPrompt = `Gere uma trilha original sem direitos autorais para YouTube: estilo ${tom || "cinem?tico leve"}, ritmo ${ritmo || "moderado"}, instrumentos principais org?nicos e camadas sutis de sintetizador. Evite elementos distrativos. Mixagem focada em voz. BPM ajustado ? fala. Dura??o total ~${duracaoMin || 8} min.`;

  const cenas: Scene[] = Array.from({ length: numCenas }).map((_, i) => {
    const idx = i + 1;
    const parte = idx === 1
      ? "Abertura/Gancho"
      : idx === numCenas
      ? "Encerramento/CTA"
      : `Bloco ${idx - 1}`;
    const tituloCena = `${parte}: ${titulo}`;
    const focoCena =
      idx === 1
        ? `Apresente o problema/oportunidade em 1-2 frases com curiosidade.`
        : idx === numCenas
        ? `Resumo em 2-3 frases, refor?ando benef?cio e CTA.`
        : `Explique um ponto espec?fico do tema com exemplo visual.`;

    const narracao =
      idx === 1
        ? `${ganchoInicial} Apresente rapidamente o mapa do v?deo.`
        : idx === numCenas
        ? `${encerramento}`
        : `Agora, sobre o ponto ${idx - 1}: descreva o conceito de forma clara, com met?fora simples e dado concreto. Frases curtas, voz ativa.`;

    const imagemBase = `${nicho || "tema"} ? ${titulo} ? composi??o cinematogr?fica, ilumina??o profissional, profundidade de campo, resolu??o 4k, estilo ${tom || "natural"}`;
    const imagemPrompt = {
      midjourney: `/imagine prompt: ${imagemBase}, propor??o 16:9, hiper-realista, sem texto, foco no assunto, cores equilibradas, trending on artstation --ar 16:9 --v 6.0`,
      sdxl: `${imagemBase}, ultra-detailed, 16:9, photorealistic, no text, cinematic lighting, bokeh, depth of field, rule of thirds`
    };

    const sfxPrompt =
      idx === 1
        ? "SFX: whoosh de abertura sutil + click suave ao aparecer t?tulo."
        : idx === numCenas
        ? "SFX: swell de encerramento + pop suave em CTA."
        : "SFX: transi??o curta (whoosh) + efeitos contextuais do exemplo (ambiente leve).";

    const musicaPrompt = `Trilha por cena: manter coer?ncia da trilha geral, aumentar levemente energia em transi??es; intensidade ${idx === 1 ? "+15%" : idx === numCenas ? "-20%" : "+5%"}.`;

    const animacaoPrompt = {
      runway: `Anima??o Runway Gen-3: c?mera ${idx === 1 ? "push-in lento" : idx === numCenas ? "pull-back" : "pan lateral suave"}, 3-5s, parallax leve, foco no assunto, detalhes sutilmente vivos (luz, part?culas), evitar distor??es de rosto/m?os.`,
      pika: `Anima??o Pika 1.0: motion ${idx === 1 ? "zoom-in sutil" : idx === numCenas ? "zoom-out sutil" : "dolly lateral"}, 3-5s, estabiliza??o suave, preservando composi??o e nitidez.`,
    };

    return {
      id: idx,
      titulo: tituloCena,
      descricao: focoCena,
      narracao,
      imagemPrompt,
      sfxPrompt,
      musicaPrompt,
      animacaoPrompt,
    };
  });

  return {
    sinopse,
    pauta,
    estruturaVideo,
    ganchoInicial,
    encerramento,
    trilhaGeralPrompt,
    cenas,
  };
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {
    // fallback noop
  });
}

function download(filename: string, content: string, mime = "application/json") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [inputs, setInputs] = useState<Inputs>({
    titulo: "Segredo do h?bito de leitura di?ria",
    nicho: "produtividade e estudos",
    publico: "iniciante em busca de disciplina",
    duracaoMin: 8,
    tom: "motivacional e pr?tico",
    ritmo: "din?mico",
    idioma: "pt-BR",
    chamadasAcoes: true,
  });

  const output = useMemo(() => generate(inputs), [inputs]);

  const fileSlug = slugify(inputs.titulo || "roteiro");

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Assistente de Roteiros e Prompts para YouTube
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Gere roteiro, cenas, trilha, SFX, imagens e prompts de anima??o ? prontos para IA.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-lg font-medium">Configura??es</h2>
            <label className="grid gap-1">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">T?tulo/tema</span>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                value={inputs.titulo}
                onChange={(e) => setInputs((s) => ({ ...s, titulo: e.target.value }))}
                placeholder="Ex.: Segredos para manter o h?bito de leitura"
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">Nicho</span>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                value={inputs.nicho}
                onChange={(e) => setInputs((s) => ({ ...s, nicho: e.target.value }))}
                placeholder="Ex.: produtividade, finan?as, curiosidades, terror, mist?rios"
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">P?blico alvo</span>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                value={inputs.publico}
                onChange={(e) => setInputs((s) => ({ ...s, publico: e.target.value }))}
                placeholder="Ex.: iniciantes, curiosos, profissionais, adolescentes"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Dura??o (min)</span>
                <input
                  type="number"
                  min={1}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                  value={inputs.duracaoMin}
                  onChange={(e) =>
                    setInputs((s) => ({ ...s, duracaoMin: Number(e.target.value || 0) }))
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Idioma/Narra??o</span>
                <input
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                  value={inputs.idioma}
                  onChange={(e) => setInputs((s) => ({ ...s, idioma: e.target.value }))}
                  placeholder="pt-BR, pt-PT, en-US, es-ES..."
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Tom</span>
                <input
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                  value={inputs.tom}
                  onChange={(e) => setInputs((s) => ({ ...s, tom: e.target.value }))}
                  placeholder="Ex.: cinematogr?fico, misterioso, leve, humor?stico"
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Ritmo</span>
                <input
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                  value={inputs.ritmo}
                  onChange={(e) => setInputs((s) => ({ ...s, ritmo: e.target.value }))}
                  placeholder="Ex.: din?mico, calmo, acelerado"
                />
              </label>
            </div>

            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={inputs.chamadasAcoes}
                onChange={(e) => setInputs((s) => ({ ...s, chamadasAcoes: e.target.checked }))}
              />
              Incluir chamadas para a??o (CTA)
            </label>

            <div className="flex gap-2 pt-2">
              <button
                className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                onClick={() => setInputs({ ...inputs })}
              >
                Gerar
              </button>
              <button
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                onClick={() =>
                  download(`${fileSlug}.json`, JSON.stringify({ inputs, output }, null, 2))
                }
              >
                Baixar JSON
              </button>
              <button
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                onClick={() =>
                  download(
                    `${fileSlug}.txt`,
                    [
                      `T?TULO: ${inputs.titulo}`,
                      `NICHO: ${inputs.nicho}`,
                      `P?BLICO: ${inputs.publico}`,
                      `DURA??O: ${inputs.duracaoMin} min`,
                      "",
                      `SINOPSE: ${output.sinopse}`,
                      "",
                      "PAUTA:",
                      ...output.pauta.map((x, i) => `${i + 1}. ${x}`),
                      "",
                      "ESTRUTURA DO V?DEO:",
                      ...output.estruturaVideo.map((x, i) => `${i + 1}. ${x}`),
                      "",
                      `TRILHA GERAL: ${output.trilhaGeralPrompt}`,
                      "",
                      ...output.cenas.flatMap((c) => [
                        `CENA ${c.id} ? ${c.titulo}`,
                        `Descri??o: ${c.descricao}`,
                        `Narra??o: ${c.narracao}`,
                        `Imagem (Midjourney): ${c.imagemPrompt.midjourney}`,
                        `Imagem (SDXL): ${c.imagemPrompt.sdxl}`,
                        `SFX: ${c.sfxPrompt}`,
                        `M?sica: ${c.musicaPrompt}`,
                        `Anima??o (Runway): ${c.animacaoPrompt.runway}`,
                        `Anima??o (Pika): ${c.animacaoPrompt.pika}`,
                        "",
                      ]),
                    ].join("\n"),
                    "text/plain"
                  )
                }
              >
                Baixar TXT
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-medium">Sinopse</h2>
                <button
                  className="text-xs text-zinc-500 hover:underline"
                  onClick={() => copyToClipboard(output.sinopse)}
                >
                  Copiar
                </button>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{output.sinopse}</p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-medium">Pauta</h2>
                <button
                  className="text-xs text-zinc-500 hover:underline"
                  onClick={() => copyToClipboard(output.pauta.map((x, i) => `${i + 1}. ${x}`).join("\n"))}
                >
                  Copiar
                </button>
              </div>
              <ul className="list-disc pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                {output.pauta.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-medium">Estrutura do V?deo</h2>
                <button
                  className="text-xs text-zinc-500 hover:underline"
                  onClick={() => copyToClipboard(output.estruturaVideo.map((x, i) => `${i + 1}. ${x}`).join("\n"))}
                >
                  Copiar
                </button>
              </div>
              <ul className="list-disc pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                {output.estruturaVideo.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-medium">Trilha (Geral)</h2>
                <button
                  className="text-xs text-zinc-500 hover:underline"
                  onClick={() => copyToClipboard(output.trilhaGeralPrompt)}
                >
                  Copiar
                </button>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{output.trilhaGeralPrompt}</p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Cenas e Prompts</h2>
            <button
              className="text-xs text-zinc-500 hover:underline"
              onClick={() =>
                copyToClipboard(
                  output.cenas
                    .map(
                      (c) =>
                        `CENA ${c.id} ? ${c.titulo}\nDescri??o: ${c.descricao}\nNarra??o: ${c.narracao}\nImagem (Midjourney): ${c.imagemPrompt.midjourney}\nImagem (SDXL): ${c.imagemPrompt.sdxl}\nSFX: ${c.sfxPrompt}\nM?sica: ${c.musicaPrompt}\nAnima??o (Runway): ${c.animacaoPrompt.runway}\nAnima??o (Pika): ${c.animacaoPrompt.pika}`
                    )
                    .join("\n\n")
                )
              }
            >
              Copiar tudo
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {output.cenas.map((cena) => (
              <div
                key={cena.id}
                className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Cena {cena.id}: {cena.titulo}</h3>
                    <p className="text-xs text-zinc-500">{cena.descricao}</p>
                  </div>
                  <button
                    className="text-xs text-zinc-500 hover:underline"
                    onClick={() =>
                      copyToClipboard(
                        `Narra??o: ${cena.narracao}\nImagem (MJ): ${cena.imagemPrompt.midjourney}\nImagem (SDXL): ${cena.imagemPrompt.sdxl}\nSFX: ${cena.sfxPrompt}\nM?sica: ${cena.musicaPrompt}\nRunway: ${cena.animacaoPrompt.runway}\nPika: ${cena.animacaoPrompt.pika}`
                      )
                    }
                  >
                    Copiar cena
                  </button>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <div className="text-xs font-medium text-zinc-500">Narra??o</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.narracao}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500">Imagem (Midjourney)</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.imagemPrompt.midjourney}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500">Imagem (SDXL)</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.imagemPrompt.sdxl}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500">SFX</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.sfxPrompt}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500">M?sica</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.musicaPrompt}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500">Anima??o (Runway)</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.animacaoPrompt.runway}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500">Anima??o (Pika)</div>
                    <p className="text-zinc-700 dark:text-zinc-300">{cena.animacaoPrompt.pika}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="pb-10 text-center text-xs text-zinc-500">
          Feito para criadores: gere prompts e produza v?deos com IA.
        </footer>
      </main>
    </div>
  );
}
