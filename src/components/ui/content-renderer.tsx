function renderParagraph(text: string, key: string) {
  return <p key={key}>{text}</p>;
}

export function ContentRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  function flushList() {
    if (listItems.length === 0) {
      return;
    }

    blocks.push(
      <ul key={`list-${blocks.length}`}>
        {listItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
    listItems = [];
  }

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith("### ")) {
      flushList();
      blocks.push(<h4 key={`h4-${index}`}>{trimmed.replace(/^### /, "")}</h4>);
      return;
    }

    if (trimmed.startsWith("## ")) {
      flushList();
      blocks.push(<h3 key={`h3-${index}`}>{trimmed.replace(/^## /, "")}</h3>);
      return;
    }

    if (trimmed.startsWith("- ")) {
      listItems.push(trimmed.replace(/^- /, ""));
      return;
    }

    flushList();
    blocks.push(renderParagraph(trimmed, `p-${index}`));
  });

  flushList();

  return <div className="content-renderer">{blocks}</div>;
}
