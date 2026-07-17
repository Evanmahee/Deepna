type InlineAlertProps = {
  message: string;
  shake?: boolean;
};

export function InlineAlert({ message, shake = true }: InlineAlertProps) {
  return (
    <p
      className={`mt-3 rounded-xl border border-red-400/15 bg-red-500/10 px-3 py-2.5 text-sm leading-relaxed text-red-300/90 ${
        shake ? "motion-shake-error" : ""
      }`}
      role="alert"
    >
      {message}
    </p>
  );
}
