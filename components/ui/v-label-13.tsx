"use client";

import { MailIcon } from "lucide-react";
import { useId } from "react";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Reference pattern — label + optional icon + input (Filary panel tokens). */
export default function Pattern() {
  const id = useId();
  return (
    <Field className="w-full max-w-xs">
      <Label className="gap-1.5" htmlFor={id}>
        <MailIcon aria-hidden="true" className="size-3.5" />
        Email address
      </Label>
      <Input id={id} placeholder="you@example.com" type="email" />
    </Field>
  );
}
