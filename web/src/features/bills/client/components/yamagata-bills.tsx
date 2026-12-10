"use client";

import { useId, useState } from "react";
import { Container } from "@/components/layouts/container";
import september from "../../shared/yamagata-bills.json";
import { december } from "../../shared/yamagata-december-2026";

const labels = {
  passed: "可決",
  recognized: "認定",
  both: "可決・認定",
  consent: "同意",
  pending: "議決結果未公表",
} as const;

type Result = keyof typeof labels;

function normalize(text: string) {
  return text.normalize("NFKC").trim().toLocaleLowerCase("ja");
}

const sessions = [
  december,
  {
    ...september,
    id: "2026-09",
    title: "令和8年9月定例会",
    period: "2026年9月3日〜9月25日",
    bills: september.bills.map((bill) => ({
      ...bill,
      result: bill.result as Result,
      numberLabel: `議第${bill.number}号`,
    })),
  },
];

export function YamagataBills() {
  const sessionId = useId();
  const queryId = useId();
  const resultId = useId();
  const [selectedSession, setSelectedSession] = useState(sessions[0].id);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const session = sessions.find(({ id }) => id === selectedSession) ?? sessions[0];
  const results = Object.entries(labels).filter(([value]) =>
    session.bills.some((bill) => bill.result === value)
  );
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const filtered = session.bills.filter((bill) => {
    const searchText = normalize(`${bill.numberLabel} ${bill.title} ${bill.headline} ${bill.summary}`);
    return (!result || bill.result === result) && words.every((word) => searchText.includes(word));
  });

  return (
    <Container className="py-12">
      <section id="bills" aria-labelledby="session-heading">
        <h2 id="session-heading" className="text-2xl font-bold">議案一覧</h2>
        <div className="mt-4 grid max-w-sm gap-1">
          <label htmlFor={sessionId} className="text-sm font-bold">定例会</label>
          <select
            id={sessionId}
            value={session.id}
            onChange={(event) => {
              setSelectedSession(event.target.value);
              setQuery("");
              setResult("");
            }}
            className="min-w-0 rounded-md border bg-card p-2"
          >
            {sessions.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
          <p className="mt-1 text-sm">{session.period}</p>
        </div>
        <div role="search" className="mt-6 flex flex-wrap gap-3">
          <div className="grid min-w-0 flex-[3_1_10rem] gap-1">
            <label htmlFor={queryId} className="text-sm font-bold">議案を検索</label>
            <input id={queryId} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="キーワード・議案番号" className="min-w-0 rounded-md border bg-card p-2" />
          </div>
          <div className="grid min-w-0 flex-[1_1_7rem] gap-1">
            <label htmlFor={resultId} className="text-sm font-bold">議決結果</label>
            <select id={resultId} value={result} onChange={(event) => setResult(event.target.value)} className="min-w-0 rounded-md border bg-card p-2">
              <option value="">すべて</option>
              {results.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>
        <p role="status" className="my-3 text-sm">{filtered.length}件の議案</p>
        {filtered.length ? (
          <ul key={session.id} className="divide-y border-y bg-card">
            {filtered.map((bill) => (
              <li id={`bill-${bill.number}`} key={bill.number} data-result={bill.result}>
                <article className="px-4 py-4 sm:px-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mirai-text-secondary">
                    <span>{bill.numberLabel}</span>
                    <span className="rounded bg-mirai-gradient px-2 py-0.5 font-bold text-primary">
                      {labels[bill.result]}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base leading-snug font-bold sm:text-lg">
                    {bill.headline}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mirai-text-secondary">
                    {bill.summary}
                  </p>
                  <details className="mt-2 text-sm">
                    <summary className="w-fit cursor-pointer text-primary">
                      正式名称・出典
                    </summary>
                    <div className="mt-1 space-y-1.5 pl-4">
                      <p>{bill.title}</p>
                      {bill.date && (
                        <p><time dateTime={bill.date}>{Number(bill.date.slice(5, 7))}月{Number(bill.date.slice(8))}日</time>議決</p>
                      )}
                      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-primary underline">
                        {bill.references.map((source) => (
                          <li key={source.url}><a href={source.url}>{source.label} ↗</a></li>
                        ))}
                        {bill.date && <li><a href={session.sources[0].url}>議決結果 ↗</a></li>}
                      </ul>
                    </div>
                  </details>
                </article>
              </li>
            ))}
          </ul>
        ) : <p>該当する議案がありません。検索語や議決結果を変更してください。</p>}
      </section>
      <section id="sources" className="mt-12" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-lg font-bold">公式資料</h2>
        <p className="mt-1 text-sm">議案の内容は山形市の公表資料をもとに要約しています。</p>
        <ul className="mt-2 space-y-1 text-primary underline">
          {session.sources.map((source) => (
            <li key={source.url}><a href={source.url}>{source.label} ↗</a></li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
