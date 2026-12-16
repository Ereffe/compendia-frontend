export type CitationParts = { id: string; author: string | null; title: string; date: string; year: string; url: string };

const escapeBibtex = (text: string) => text.replace(/[&%#_$]/g, String.raw`\$&`);

export const apaCitation = ({ author, title, date, url }: CitationParts) => {
    const authorPart = author ? `${author}. ` : "";
    return `${authorPart}(${date}). ${title}. Compedia. ${url}`;
};

export const bibtexCitation = ({ id, author, title, year, url }: CitationParts) =>
    [
        `@misc{compedia-${id.slice(0, 8)},`,
        ...(author ? [`  author = {${escapeBibtex(author)}},`] : []),
        `  title = {{${escapeBibtex(title)}}},`,
        `  year = {${year}},`,
        "  howpublished = {Compedia},",
        `  url = {${url}}`,
        "}",
    ].join("\n");
