'use client';

import Link from 'next/link';
import styled, { css } from 'styled-components';
import { focusRing, textStyle } from '@/styles/mixins';

/** The body already has the blue spotlight; the gold beam is a fixed full-viewport layer on top of it. */
const goldBeam = css`
  &::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: ${({ theme }) => theme.gradient.goldBeam};
  }
`;

/** Narrow centered column for sign-in, onboarding and end-of-round screens. */
export const Screen = styled.main<{ $beam?: 'blue' | 'gold' }>`
  position: relative;
  min-height: 100dvh;
  padding: ${({ theme }) => `${theme.space[9]} ${theme.space[5]} ${theme.space[8]}`};
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-width: 480px;
  margin: 0 auto;
  ${({ $beam }) => $beam === 'gold' && goldBeam};
  ${({ theme }) => theme.media.desktop} {
    max-width: 560px;
    justify-content: center;
  }
`;

/** Content area inside the app shell: full width on mobile, up to 1100 px (or 720 px narrow) on desktop. */
export const Page = styled.main<{ $narrow?: boolean; $beam?: 'blue' | 'gold' }>`
  position: relative;
  width: 100%;
  max-width: ${({ theme, $narrow }) => ($narrow ? '720px' : theme.size.content)};
  margin: 0 auto;
  padding: ${({ theme }) => `${theme.space[9]} ${theme.space[5]} ${theme.space[8]}`};
  display: flex;
  flex-direction: column;
  gap: 28px;
  ${({ $beam }) => $beam === 'gold' && goldBeam};
  ${({ theme }) => theme.media.desktop} {
    padding: 48px clamp(20px, 4vw, 56px) 56px;
    gap: 32px;
  }
`;

/** Desktop: two (or more) columns that collapse to one on narrow screens. */
export const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: ${({ theme }) => theme.space[6]};
  align-items: start;
`;

/** Main content plus a 280 px side column on desktop. */
export const SideLayout = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[6]};
  align-items: start;
  ${({ theme }) => theme.media.desktop} {
    grid-template-columns: 1fr 280px;
  }
`;

export const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[5]};
  min-width: 0;
`;

/** Raised section for grouped content on wide screens (no panel look on mobile). */
export const Panel = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]};
  ${({ theme }) => theme.media.desktop} {
    padding: ${({ theme }) => theme.space[6]};
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.colors.bg.raised};
    box-shadow: ${({ theme }) => theme.shadow.highlight};
  }
`;

export const PanelHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: ${({ theme }) => theme.space[3]};
  h2 {
    ${textStyle('displaySm')};
  }
  a {
    ${textStyle('bodySm')};
  }
`;

export const MobileOnly = styled.div`
  ${({ theme }) => theme.media.desktop} {
    display: none;
  }
`;

export const Title = styled.h1`
  ${textStyle('displayLg')};
`;

export const Lead = styled.p`
  ${textStyle('bodyMd')};
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export const Small = styled.p`
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.text.tertiary};
  text-align: center;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]};
`;

export const Label = styled.label`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[2]};
  ${textStyle('bodySm')};
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export const Input = styled.input<{ $invalid?: boolean }>`
  height: ${({ theme }) => theme.size.input};
  padding: 0 ${({ theme }) => theme.space[4]};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme, $invalid }) => ($invalid ? theme.glow.wrong : theme.shadow.border)};
  ${textStyle('bodyLg')};
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text.primary};
  &::placeholder {
    color: ${({ theme }) => theme.colors.text.tertiary};
    font-weight: 500;
  }
  &:focus-visible {
    outline: none;
    box-shadow: ${({ theme }) => theme.glow.focus};
  }
`;

export const ErrorText = styled.p`
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.state.wrong};
  &::before {
    content: '✕ ';
  }
`;

export const OkText = styled.p`
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.state.correct};
  &::before {
    content: '✓ ';
  }
`;

type ButtonVariant = 'primary' | 'secondary' | 'danger';

const variants = {
  primary: css`
    background: ${({ theme }) => theme.gradient.goldButton};
    box-shadow: ${({ theme }) => theme.shadow.goldButton};
    color: ${({ theme }) => theme.colors.text.onGold};
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 700;
    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colors.gold.deep};
    }
  `,
  secondary: css`
    background: transparent;
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.blue.base};
    color: ${({ theme }) => theme.colors.blue.bright};
    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colors.blue.soft};
    }
  `,
  danger: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.state.wrong};
  `,
};

const buttonStyles = css<{ $variant?: ButtonVariant }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space[3]};
  height: ${({ theme }) => theme.size.button};
  padding: 0 ${({ theme }) => theme.space[6]};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
  transition: transform ${({ theme }) => theme.motion.duration.fast}ms;
  ${({ $variant = 'primary' }) => variants[$variant]};
  &:active:not(:disabled) {
    transform: scale(0.98);
  }
  &:disabled {
    background: ${({ theme }) => theme.colors.surface.border};
    box-shadow: none;
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
  ${focusRing};
`;

export const Button = styled.button<{ $variant?: ButtonVariant }>`
  ${buttonStyles}
`;

/** A link that looks like a Button (usable from Server Components). */
export const ButtonLink = styled(Link)<{ $variant?: ButtonVariant }>`
  ${buttonStyles}
  &:hover {
    color: ${({ theme, $variant = 'primary' }) => ($variant === 'primary' ? theme.colors.text.onGold : theme.colors.blue.bright)};
  }
`;

export const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]};
  padding: ${({ theme }) => theme.space[6]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => `${theme.shadow.card}, ${theme.shadow.highlight}`};
`;

export const Step = styled.p`
  ${textStyle('label')};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;
