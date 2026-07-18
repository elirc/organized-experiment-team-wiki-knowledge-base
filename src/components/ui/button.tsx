import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({ className, tone = "primary", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "button",
        tone === "secondary" && "button-secondary",
        tone === "ghost" && "button-ghost",
        tone === "danger" && "button-danger",
        className
      )}
      {...props}
    />
  );
}
