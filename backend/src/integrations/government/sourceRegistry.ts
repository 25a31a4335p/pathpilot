export interface ExternalSourceMetadata {
  sourceName: string;
  officialPortalNotice: string;
  isAuthorizedLiveFeed: boolean;
}

export const GOVERNMENT_SOURCE_REGISTRY: ExternalSourceMetadata[] = [
  {
    sourceName: 'National Scholarship Portal (Reference Only)',
    officialPortalNotice: 'No unauthorized scraper connected; demo records are clearly flagged.',
    isAuthorizedLiveFeed: false,
  },
  {
    sourceName: 'Skill India Digital Hub (Reference Only)',
    officialPortalNotice: 'Requires official partner API credentials when enabled.',
    isAuthorizedLiveFeed: false,
  },
];
