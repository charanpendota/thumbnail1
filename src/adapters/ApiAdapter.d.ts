import { SourceAdapter, ScrapeJob, ScrapedData } from '../interfaces/SourceAdapter';
export declare class ApiAdapter implements SourceAdapter {
    name: string;
    constructor(name: string);
    prepare(job: ScrapeJob): Promise<ScrapeJob>;
    fetch(job: ScrapeJob): Promise<any>;
    parse(json: any, job: ScrapeJob): Promise<any>;
    normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData>;
    persist(data: ScrapedData, job: ScrapeJob): Promise<void>;
}
//# sourceMappingURL=ApiAdapter.d.ts.map