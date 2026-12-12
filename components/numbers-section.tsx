"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

type StatItem = {
  label: string;
  value: string;
  hint?: string;
  href?: string;
};

const PROFILE = {
  name: "othmane ferrah",
  username: "0x0red",
  location: "MOROCCO",
  forHire: true,
  profileUrl: "https://unsplash.com/@0x0red",
  profileImage: "/Pined/IMG_9846-Pano.jpg",
};

const STATS: StatItem[] = [
  {
    label: "Unsplash views",
    value: "16.6M",
    hint: "Total impressions across published photos.",
    href: PROFILE.profileUrl,
  },
  {
    label: "Unsplash downloads",
    value: "94.5K",
    hint: "Free downloads by creators worldwide.",
    href: PROFILE.profileUrl,
  },
  {
    label: "Photos published",
    value: "909",
    hint: "Free photos shared on Unsplash.",
    href: PROFILE.profileUrl,
  },
  {
    label: "Photo likes",
    value: "5.4K",
    hint: "Community appreciation across the library.",
    href: PROFILE.profileUrl,
  },
  {
    label: "Collections",
    value: "4",
    hint: "Curated sets of work on Unsplash.",
    href: PROFILE.profileUrl,
  },
  {
    label: "Portfolio visits",
    value: "2.3K",
    hint: "People who explored this site.",
  },
];

function StatCard({ stat, index }: { stat: StatItem; index: number }) {
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-white/[0.06] md:p-8"
    >
      <p className="mb-3 text-[11px] uppercase tracking-[0.28em] text-white/45">
        {stat.label}
      </p>
      <p className="text-4xl font-light tabular-nums tracking-tight text-white md:text-5xl lg:text-6xl">
        {stat.value}
      </p>
      {stat.hint && (
        <p className="mt-3 text-sm leading-relaxed text-white/50">{stat.hint}</p>
      )}
      {stat.href && (
        <span className="mt-5 inline-flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-white/60 transition-colors group-hover:text-white">
          View profile
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
    </motion.div>
  );

  if (stat.href) {
    return (
      <Link href={stat.href} target="_blank" rel="noopener noreferrer">
        {content}
      </Link>
    );
  }

  return content;
}

export function NumbersSection() {
  return (
    <section className="relative w-full overflow-hidden py-8 md:py-12" aria-label="By the numbers">
      <div className="container relative mx-auto px-3 md:px-6 lg:px-12">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-white/40">
              Reach & impact
            </p>
            <h2 className="text-5xl font-light text-white md:text-7xl lg:text-8xl">
              By the Numbers
            </h2>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-white/60">
              <Image
                src={PROFILE.profileImage}
                alt={PROFILE.name}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover"
              />
              <span className="capitalize text-white/80">{PROFILE.name}</span>
              <span>· {PROFILE.location}</span>
              {PROFILE.forHire && (
                <span className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white/70">
                  Available for hire
                </span>
              )}
            </div>
          </div>
          <Link
            href={PROFILE.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-white/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
          >
            @{PROFILE.username} on Unsplash
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STATS.map((stat, index) => (
            <StatCard key={stat.label} stat={stat} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
