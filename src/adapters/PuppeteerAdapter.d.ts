import { SourceAdapter, ScrapeJob, ScrapedData } from '../interfaces/SourceAdapter';
export declare class PuppeteerAdapter implements SourceAdapter {
    name: string;
    constructor(name: string);
    prepare(job: ScrapeJob): Promise<ScrapeJob>;
    fetch(job: ScrapeJob): Promise<any>;
    parse(html: any, job: ScrapeJob): Promise<any>;
    normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData>;
    persist(data: ScrapedData, job: ScrapeJob): Promise<void>;
}
//# sourceMappingURL=PuppeteerAdapter.d.ts.map