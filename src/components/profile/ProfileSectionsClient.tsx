"use client";

import { useEffect, useState } from "react";
import { ProfileAccordionSection } from "@/components/profile/ProfileAccordionSection";

type ProfileSectionsClientProps = {
  account: React.ReactNode;
  identity: React.ReactNode;
  goals: React.ReactNode;
};

export function ProfileSectionsClient({
  account,
  identity,
  goals,
}: ProfileSectionsClientProps) {
  const [accountOpen, setAccountOpen] = useState(true);
  const [identityOpen, setIdentityOpen] = useState(true);
  const [goalsOpen, setGoalsOpen] = useState(false);

  useEffect(() => {
    function applyHash() {
      const hash = window.location.hash.slice(1);
      if (hash === "account") {
        setAccountOpen(true);
        setIdentityOpen(false);
        setGoalsOpen(false);
        return;
      }
      if (hash === "goals") {
        setGoalsOpen(true);
        setIdentityOpen(false);
        setAccountOpen(false);
        return;
      }
      if (hash === "identity") {
        setIdentityOpen(true);
        setGoalsOpen(false);
        setAccountOpen(false);
      }
    }

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <div className="space-y-3 px-3 pb-4 pt-2">
      <ProfileAccordionSection
        id="account"
        title="Compte"
        open={accountOpen}
        onOpenChange={setAccountOpen}
      >
        {account}
      </ProfileAccordionSection>

      <ProfileAccordionSection
        id="identity"
        title="Identité"
        open={identityOpen}
        onOpenChange={setIdentityOpen}
      >
        {identity}
      </ProfileAccordionSection>

      <ProfileAccordionSection
        id="goals"
        title="Objectifs"
        open={goalsOpen}
        onOpenChange={setGoalsOpen}
      >
        {goals}
      </ProfileAccordionSection>
    </div>
  );
}
