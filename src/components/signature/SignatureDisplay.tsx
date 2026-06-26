export function SignatureDisplay({ dataUrl }: { dataUrl: string }) {
  return (
    <div className="border border-apple-divider rounded-xl p-4 bg-white shadow-sm">
      <img src={dataUrl} alt="Signature" className="max-h-20 mx-auto" />
      <p className="text-xs text-apple-text-tertiary text-center mt-2 font-medium">
        Signed
      </p>
    </div>
  );
}
