'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { textStyle } from '@/styles/mixins';
import { Avatar } from './Avatar';
import { categoryColors } from './CategoryChip.helpers';
import { ButtonLink, Lead } from './ui';

const Challenge = styled.section`
  position: relative;
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  padding: ${({ theme }) => theme.space[5]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.gradient.goldBeam}, ${({ theme }) => theme.colors.surface.base};
  box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.gold.base};
  header {
    display: flex;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space[3]};
    ${textStyle('bodySm')};
    font-weight: 800;
    color: ${({ theme }) => theme.colors.gold.base};
  }
  header span:last-child {
    color: ${({ theme }) => theme.colors.text.tertiary};
    font-weight: 600;
  }
  h2 {
    ${textStyle('displaySm')};
  }
`;

const Stack = styled.div`
  display: flex;
  align-items: center;
  > span {
    margin-right: -8px;
    border-radius: 50%;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.surface.base};
  }
`;

type Person = { user_id: string; nickname: string; avatar_url: string | null; avatar_color: string };

export function ChallengeCard(p: { week: number; played: Person[]; members: number; me: { answered: number; finished: boolean; correct: number }; rank: number; total: number }) {
  const status = p.me.finished
    ? `Tvoj rezultat: ${p.me.correct}/${p.total} · ${p.rank}. mjesto`
    : `${p.played.length} od ${p.members} je odigralo.${p.me.answered ? ` Ti si na ${p.me.answered}/${p.total}.` : ' Ti još nisi.'}`;
  return (
    <Challenge>
      <header>
        <span>Tjedni izazov · {p.week}. tjedan</span>
        <span>do srijede 18 h</span>
      </header>
      <h2>{p.total} pitanja, ista za cijelu ekipu</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {p.played.length > 0 && (
          <Stack>
            {p.played.map((x) => (
              <Avatar key={x.user_id} nickname={x.nickname} color={x.avatar_color} url={x.avatar_url} size={32} />
            ))}
          </Stack>
        )}
        <Lead>{status}</Lead>
      </div>
      <ButtonLink href={p.me.finished ? '/izazov/rezultat' : '/izazov'} $variant={p.me.finished ? 'secondary' : 'primary'}>
        {p.me.finished ? 'Rezultati izazova' : p.me.answered ? 'Nastavi izazov' : 'Igraj izazov'}
      </ButtonLink>
    </Challenge>
  );
}

const Area = styled.li`
  display: grid;
  grid-template-columns: 120px 1fr 48px;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  ${textStyle('bodySm')};
  font-weight: 700;
  span:last-child {
    text-align: right;
    ${textStyle('number')};
  }
`;

const Bar = styled.span<{ $color: string; $pct: number }>`
  height: 8px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface.base};
  overflow: hidden;
  &::before {
    content: '';
    display: block;
    width: ${({ $pct }) => $pct}%;
    height: 100%;
    background: ${({ $color }) => $color};
  }
`;

export function FocusAreas({ areas }: { areas: { category: string; answers: number; percent: number | null }[] }) {
  if (!areas.length) {
    return <Lead>Preporuka stiže kad se zatvori prvi tjedni izazov. Do tada igraj sve kategorije.</Lead>;
  }
  return (
    <>
      <ul style={{ display: 'grid', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
        {areas.map((a) => (
          <Area key={a.category}>
            <span style={{ color: categoryColors(a.category).color }}>{a.category}</span>
            <Bar $color={categoryColors(a.category).color} $pct={a.percent ?? 0} />
            <span>{a.percent === null ? `${a.answers}/10` : `${a.percent} %`}</span>
          </Area>
        ))}
      </ul>
      <ButtonLink href="/igraj/ponudeni?podrucja=1" $variant="secondary">
        Vježbaj svoja područja
      </ButtonLink>
      <Link href="/tim" style={{ fontSize: 13 }}>
        Pokrivenost tima
      </Link>
    </>
  );
}
