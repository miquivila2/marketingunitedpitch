export const metadata = { title: "Wireframes" };

const PAPER_URL = "https://app.paper.design/file/01M8A9K52YBCCP77CSED8DBFGK/p-7-0";

/** The Paper wireframe, framed by the OBLIVION shell's Wireframes tab. Paper only opens on a desktop browser. */
export default function WireframesPage() {
  return (
    <div className="flex h-dvh flex-col">
      <iframe src={PAPER_URL} title="Wireframes de Marketing United en Paper" className="min-h-0 flex-1 border-0" allow="clipboard-read; clipboard-write" />
      <a href={PAPER_URL} target="_blank" rel="noreferrer" className="border-t px-4 py-2 text-sm underline">
        Abrir en Paper
      </a>
    </div>
  );
}
