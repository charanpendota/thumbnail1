import pytest
from pathlib import Path
from unittest.mock import Mock, AsyncMock, patch, MagicMock
from src.telegram_ingestion.pdf_handler import PDFHandler, OCRPipeline


class TestPDFHandler:
    @pytest.fixture
    def pdf_handler(self, temp_dir):
        return PDFHandler(temp_dir)
    
    @pytest.mark.asyncio
    async def test_download_document_no_document(self, pdf_handler):
        mock_message = Mock()
        mock_message.document = None
        
        result = await pdf_handler.download_document(mock_message, "test.pdf")
        
        assert result is None
    
    @pytest.mark.asyncio
    async def test_download_document_success(self, pdf_handler, temp_dir):
        mock_message = AsyncMock()
        mock_message.document = Mock()
        
        async def mock_download(file):
            Path(file).touch()
        
        mock_message.download_media = mock_download
        
        result = await pdf_handler.download_document(mock_message, "test.pdf")
        
        assert result is not None
        assert Path(result).exists()
        assert "test.pdf" in result
    
    def test_extract_text_from_pdf_no_file(self, pdf_handler):
        result = pdf_handler.extract_text_from_pdf("/nonexistent/file.pdf")
        
        assert result is None
    
    def test_extract_text_from_pdf_success(self, pdf_handler, temp_dir):
        test_pdf = temp_dir / "test.pdf"
        test_pdf.touch()
        
        with patch('PyPDF2.PdfReader') as mock_reader_class:
            mock_page = Mock()
            mock_page.extract_text.return_value = "Sample job posting text"
            
            mock_reader = Mock()
            mock_reader.pages = [mock_page]
            mock_reader_class.return_value = mock_reader
            
            result = pdf_handler.extract_text_from_pdf(str(test_pdf))
            
            assert result == "Sample job posting text"
    
    def test_perform_ocr_success(self, pdf_handler, temp_dir):
        test_pdf = temp_dir / "test.pdf"
        test_pdf.touch()
        
        with patch('pdf2image.convert_from_path') as mock_convert, \
             patch('pytesseract.image_to_string') as mock_tesseract:
            mock_image = Mock()
            mock_convert.return_value = [mock_image]
            mock_tesseract.return_value = "OCR extracted text"
            
            result = pdf_handler.perform_ocr(str(test_pdf))
            
            assert result is not None
            assert "OCR extracted text" in result
    
    @pytest.mark.asyncio
    async def test_process_pdf_text_extraction(self, pdf_handler, temp_dir):
        test_pdf = temp_dir / "test.pdf"
        test_pdf.touch()
        
        with patch.object(pdf_handler, 'extract_text_from_pdf') as mock_extract:
            mock_extract.return_value = "A" * 150
            
            result = await pdf_handler.process_pdf(str(test_pdf))
            
            assert result["success"] is True
            assert result["text_extracted"] is not None
            assert len(result["text_extracted"]) >= 100
    
    @pytest.mark.asyncio
    async def test_process_pdf_fallback_to_ocr(self, pdf_handler, temp_dir):
        test_pdf = temp_dir / "test.pdf"
        test_pdf.touch()
        
        with patch.object(pdf_handler, 'extract_text_from_pdf') as mock_extract, \
             patch.object(pdf_handler, 'perform_ocr') as mock_ocr:
            
            mock_extract.return_value = "Short"
            mock_ocr.return_value = "OCR text from scanned document"
            
            result = await pdf_handler.process_pdf(str(test_pdf))
            
            assert result["success"] is True
            assert result["ocr_text"] is not None


class TestOCRPipeline:
    @pytest.fixture
    def ocr_pipeline(self, temp_dir):
        pipeline = OCRPipeline()
        pipeline.initialize(temp_dir)
        return pipeline
    
    @pytest.mark.asyncio
    async def test_process_attachment_no_document(self, ocr_pipeline):
        mock_message = Mock()
        mock_message.document = None
        
        result = await ocr_pipeline.process_attachment(mock_message, "test_channel", 123)
        
        assert result["downloaded"] is False
        assert result["file_path"] is None
    
    @pytest.mark.asyncio
    async def test_process_attachment_with_pdf(self, ocr_pipeline, temp_dir):
        mock_message = AsyncMock()
        mock_document = Mock()
        mock_attribute = Mock()
        mock_attribute.file_name = "job_posting.pdf"
        mock_document.attributes = [mock_attribute]
        mock_document.id = 12345
        mock_message.document = mock_document
        
        async def mock_download(file):
            Path(file).touch()
        
        mock_message.download_media = mock_download
        
        with patch.object(ocr_pipeline.pdf_handler, 'process_pdf') as mock_process:
            mock_process.return_value = {
                "text_extracted": "Extracted job description",
                "ocr_text": None,
                "success": True
            }
            
            result = await ocr_pipeline.process_attachment(mock_message, "channel1", 123)
            
            assert result["downloaded"] is True
            assert result["file_path"] is not None
            assert result["extracted_text"] is not None
    
    @pytest.mark.asyncio
    async def test_process_attachment_filename_sanitization(self, ocr_pipeline):
        mock_message = AsyncMock()
        mock_document = Mock()
        mock_attribute = Mock()
        mock_attribute.file_name = "../../etc/passwd"
        mock_document.attributes = [mock_attribute]
        mock_document.id = 999
        mock_message.document = mock_document
        
        downloaded_file = None
        
        async def mock_download(file):
            nonlocal downloaded_file
            downloaded_file = file
            Path(file).touch()
        
        mock_message.download_media = mock_download
        
        result = await ocr_pipeline.process_attachment(mock_message, "channel1", 123)
        
        assert result["downloaded"] is True
        assert downloaded_file is not None
        assert "channel1_123" in downloaded_file
        filename = Path(downloaded_file).name
        assert "/" not in filename
        assert "\\" not in filename
