"use client";

export default function SurveyResultsError() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center px-6 py-16 text-center break-keep">
      <h1 className="text-2xl font-black text-ink">설문 결과를 불러오지 못했습니다.</h1>
      <p className="mt-3 text-sm text-muted">
        일시적인 연결 문제일 수 있습니다. 잠시 후 다시 시도해주세요.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink"
      >
        다시 시도
      </button>
    </main>
  );
}
