import { SourceAdapter, ScrapeJob, ScrapedData } from '../interfaces/SourceAdapter';
export declare class PdfAdapter implements SourceAdapter {
    name: string;
    constructor(name: string);
    prepare(job: ScrapeJob): Promise<ScrapeJob>;
    fetch(job: ScrapeJob): Promise<any>;
    parse(buffer: any, job: ScrapeJob): Promise<any>;
    normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData>;
    persist(data: ScrapedData, job: ScrapeJob): Promise<void>;
}
//# sourceMappingURL=PdfAdapter.d.ts.map