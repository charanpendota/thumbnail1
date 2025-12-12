export interface ScrapeJob {
    id: string;
    url: string;
    source: string;
    context?: any;
}
export interface ScrapedData {
    url: string;
    data: any;
    timestamp: number;
}
export interface SourceAdapter {
    name: string;
    prepare(job: ScrapeJob): Promise<ScrapeJob>;
    fetch(job: ScrapeJob): Promise<any>;
    parse(raw: any, job: ScrapeJob): Promise<any>;
    normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData>;
    persist(data: ScrapedData, job: ScrapeJob): Promise<void>;
}
//# sourceMappingURL=SourceAdapter.d.ts.map