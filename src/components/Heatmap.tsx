'use client';

import styled from 'styled-components';
import { textStyle } from '@/styles/mixins';
import { theme } from '@/styles/theme';
import { Avatar } from './Avatar';
import { heatClass } from './Heatmap.helpers';

type Member = { id: string; nickname: string; avatar_url: string | null; avatar_color: string };
type Row = { category: string; values: (number | null)[]; best: boolean[]; covered: boolean };

const Scroll = styled.div`
  overflow-x: auto;
  margin: 0 -${({ theme }) => theme.space[5]};
  padding: 0 ${({ theme }) => theme.space[5]};
`;

const Grid = styled.div<{ $cols: number }>`
  display: grid;
  grid-template-columns: minmax(112px, 1.4fr) repeat(${({ $cols }) => $cols}, minmax(52px, 1fr));
  gap: 6px;
  min-width: ${({ $cols }) => 120 + $cols * 58}px;
`;

const Head = styled.div`
  display: grid;
  justify-items: center;
  gap: 4px;
  ${textStyle('bodySm')};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
  overflow: hidden;
`;

const RowHead = styled.div<{ $covered: boolean }>`
  display: flex;
  flex-direction: column;
  justify-content: center;
  ${textStyle('bodySm')};
  font-weight: 700;
  small {
    font-size: 11px;
    font-weight: 700;
    color: ${({ theme, $covered }) => ($covered ? theme.colors.state.correct : theme.colors.state.wrong)};
  }
`;

const CellBox = styled.div<{ $bg: string; $fg: string; $best: boolean }>`
  display: grid;
  place-items: center;
  height: 38px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ $bg }) => $bg};
  color: ${({ $fg }) => $fg};
  box-shadow: ${({ $best, theme }) => ($best ? `inset 0 0 0 2px ${theme.colors.text.primary}` : 'none')};
  ${textStyle('number')};
  font-size: 12px;
  font-weight: 800;
`;

const Legend = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: ${({ theme }) => theme.space[4]};
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.text.tertiary};
  span {
    width: 24px;
    height: 14px;
    border-radius: 4px;
  }
`;

export function Heatmap({ members, rows, meId }: { members: Member[]; rows: Row[]; meId: string }) {
  return (
    <>
      <Scroll>
        <Grid $cols={members.length} role="table" aria-label="Postotak točnih odgovora po članu i kategoriji">
          <div role="row" style={{ display: 'contents' }}>
            <div role="columnheader" />
            {members.map((m) => (
              <Head key={m.id} role="columnheader">
                <Avatar nickname={m.nickname} color={m.avatar_color} url={m.avatar_url} size={28} me={m.id === meId} />
                {m.nickname}
              </Head>
            ))}
          </div>
          {rows.map((r) => (
            <div key={r.category} role="row" style={{ display: 'contents' }}>
              <RowHead role="rowheader" $covered={r.covered}>
                {r.category}
                <small>{r.covered ? '✓ pokriveno' : '✕ rupa'}</small>
              </RowHead>
              {r.values.map((v, i) => {
                const heat = heatClass(v);
                return (
                  <CellBox key={members[i].id} role="cell" $bg={heat.bg} $fg={heat.fg} $best={r.best[i]} aria-label={`${members[i].nickname}, ${r.category}: ${v === null ? 'premalo odgovora' : `${v} %`}`}>
                    {v === null ? '–' : v}
                  </CellBox>
                );
              })}
            </div>
          ))}
        </Grid>
      </Scroll>
      <Legend aria-hidden="true">
        manje
        {theme.colors.heat.map((h) => (
          <span key={h.label} style={{ background: h.bg }} />
        ))}
        više · „–” znači manje od 10 odgovora
      </Legend>
    </>
  );
}
