import { docUrl, docsNav, getNavGroups } from '../../lib/docs';
import { Brand } from './brand';
import { Button } from './button';
import { DiscordIcon, GitHubIcon } from './icons';
import { MobileDocsNav } from './mobile-docs-nav';
import { Navbar } from './navbar';
import { SearchModal } from './search-modal';
import { ThemeToggle } from './theme-toggle';
import { VersionMenu } from './version-menu';

export interface HeaderProps {
  mode: 'home' | 'docs';
  version?: string;
  activeSlug?: string;
}

const GITHUB_URL = 'https://github.com/capstan-operator/capstan';
const DISCORD_URL = 'https://discord.gg/Q38Ww92zFT';

export function Header({ mode, version = docsNav.defaultVersion, activeSlug = '' }: HeaderProps) {
  const isHome = mode === 'home';
  const docsHref = docUrl('installation', version);
  const groups = isHome ? [] : getNavGroups(version);

  return (
    <header className={isHome ? 'site-header' : 'docbar'}>
      <div className="header-inner">
        <div className="header-left">
          <Brand name="Capstan" aria-label="Capstan home" />
          <VersionMenu
            version={version}
            versions={docsNav.versions}
            defaultVersion={docsNav.defaultVersion}
            slug={isHome ? 'installation' : activeSlug || 'installation'}
          />
          <Navbar aria-label="Main">
            {isHome ? (
              <>
                <Navbar.Item href={docsHref}>Docs</Navbar.Item>
                <Navbar.Item href="#agents">Agents</Navbar.Item>
                <Navbar.Item href={GITHUB_URL} className="nav-icon-link"><GitHubIcon />GitHub</Navbar.Item>
              </>
            ) : (
              <>
                <Navbar.Item href="/">Home</Navbar.Item>
                <Navbar.Item href={docsHref} current>
                  Docs
                </Navbar.Item>
                <Navbar.Item href={GITHUB_URL} className="nav-icon-link"><GitHubIcon />GitHub</Navbar.Item>
              </>
            )}
          </Navbar>
        </div>
        <div className="header-right">
          {!isHome && <MobileDocsNav groups={groups} version={version} activeSlug={activeSlug} />}
          <SearchModal version={version} compact={isHome} />
          <a className="icon-link" href={DISCORD_URL} target="_blank" rel="noopener noreferrer" aria-label="Discord" title="Discord">
            <DiscordIcon />
          </a>
          <ThemeToggle />
          {isHome ? (
            <Button size="sm" href={docsHref} iconTrailing="arrow">
              Get started
            </Button>
          ) : (
            <Button size="sm" href={GITHUB_URL} iconTrailing="↗">
              <GitHubIcon />GitHub
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
