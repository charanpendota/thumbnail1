.PHONY: help install test run clean setup-db

help:
	@echo "Telegram Job Ingestion - Available Commands:"
	@echo ""
	@echo "  make install      - Install dependencies"
	@echo "  make test         - Run tests"
	@echo "  make test-cov     - Run tests with coverage"
	@echo "  make run-once     - Run single poll"
	@echo "  make run-poll     - Run continuous polling"
	@echo "  make run-live     - Run live listener"
	@echo "  make setup-db     - Initialize database"
	@echo "  make query        - Query recent jobs"
	@echo "  make stats        - Show statistics"
	@echo "  make test-parser  - Test message parser"
	@echo "  make clean        - Clean temporary files"
	@echo ""

install:
	pip install -r requirements.txt

test:
	pytest tests/ -v

test-cov:
	pytest tests/ --cov=src.telegram_ingestion --cov-report=html --cov-report=term

run-once:
	python -m src.telegram_ingestion.main once

run-poll:
	python -m src.telegram_ingestion.main poll

run-live:
	python -m src.telegram_ingestion.main live

setup-db:
	python -c "import asyncio; from src.telegram_ingestion.persistence import Database; asyncio.run(Database().init_db())"

query:
	python examples/query_jobs.py

stats:
	python examples/query_jobs.py --stats

test-parser:
	python examples/test_parser.py

test-parser-interactive:
	python examples/test_parser.py --interactive

clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
	rm -rf htmlcov/ .coverage build/ dist/
