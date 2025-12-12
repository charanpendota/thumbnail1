import os
import logging
from pathlib import Path
from typing import Optional, List
import aiofiles
from tenacity import retry, stop_after_attempt, wait_exponential

logger = logging.getLogger(__name__)


class PDFHandler:
    def __init__(self, downloads_dir: Path):
        self.downloads_dir = downloads_dir
        self.downloads_dir.mkdir(parents=True, exist_ok=True)
    
    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def download_document(self, message, filename: str) -> Optional[str]:
        try:
            if not message.document:
                return None
            
            file_path = self.downloads_dir / filename
            
            await message.download_media(file=str(file_path))
            
            logger.info(f"Downloaded document: {filename}")
            return str(file_path)
        
        except Exception as e:
            logger.error(f"Failed to download document {filename}: {e}")
            raise
    
    def extract_text_from_pdf(self, pdf_path: str) -> Optional[str]:
        try:
            import PyPDF2
            
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                
                for page in pdf_reader.pages:
                    text += page.extract_text()
                
                logger.info(f"Extracted {len(text)} characters from PDF: {pdf_path}")
                return text
        
        except Exception as e:
            logger.error(f"Failed to extract text from PDF {pdf_path}: {e}")
            return None
    
    def perform_ocr(self, pdf_path: str) -> Optional[str]:
        try:
            from pdf2image import convert_from_path
            import pytesseract
            from .config import config
            
            if not config.settings.ocr_enabled:
                logger.info("OCR is disabled in configuration")
                return None
            
            if config.settings.tesseract_cmd:
                pytesseract.pytesseract.tesseract_cmd = config.settings.tesseract_cmd
            
            logger.info(f"Starting OCR for: {pdf_path}")
            
            images = convert_from_path(pdf_path, dpi=200)
            
            ocr_text = ""
            for i, image in enumerate(images):
                page_text = pytesseract.image_to_string(image)
                ocr_text += f"\n--- Page {i+1} ---\n{page_text}"
            
            logger.info(f"OCR extracted {len(ocr_text)} characters from {pdf_path}")
            return ocr_text
        
        except ImportError:
            logger.warning("OCR dependencies not available. Install pytesseract and pdf2image.")
            return None
        except Exception as e:
            logger.error(f"OCR failed for {pdf_path}: {e}")
            return None
    
    async def process_pdf(self, pdf_path: str) -> dict:
        result = {
            "pdf_path": pdf_path,
            "text_extracted": None,
            "ocr_text": None,
            "success": False
        }
        
        text = self.extract_text_from_pdf(pdf_path)
        if text and len(text.strip()) > 100:
            result["text_extracted"] = text
            result["success"] = True
        else:
            logger.info(f"PDF text extraction yielded little text. Attempting OCR...")
            ocr_text = self.perform_ocr(pdf_path)
            if ocr_text:
                result["ocr_text"] = ocr_text
                result["success"] = True
        
        return result


class OCRPipeline:
    def __init__(self):
        self.pdf_handler = None
    
    def initialize(self, downloads_dir: Path):
        self.pdf_handler = PDFHandler(downloads_dir)
    
    async def process_attachment(self, message, channel: str, message_id: int) -> dict:
        if not self.pdf_handler:
            raise RuntimeError("OCR Pipeline not initialized")
        
        result = {
            "downloaded": False,
            "file_path": None,
            "extracted_text": None,
            "ocr_text": None
        }
        
        try:
            if message.document:
                filename = message.document.attributes[0].file_name if hasattr(message.document.attributes[0], 'file_name') else f"{channel}_{message_id}.pdf"
                
                if not filename:
                    filename = f"{channel}_{message_id}_{message.document.id}.pdf"
                
                safe_filename = "".join(c for c in filename if c.isalnum() or c in "._- ")
                safe_filename = f"{channel}_{message_id}_{safe_filename}"
                
                file_path = await self.pdf_handler.download_document(message, safe_filename)
                
                if file_path:
                    result["downloaded"] = True
                    result["file_path"] = file_path
                    
                    if file_path.lower().endswith('.pdf'):
                        pdf_result = await self.pdf_handler.process_pdf(file_path)
                        result["extracted_text"] = pdf_result.get("text_extracted")
                        result["ocr_text"] = pdf_result.get("ocr_text")
        
        except Exception as e:
            logger.error(f"Failed to process attachment for message {message_id}: {e}")
        
        return result
