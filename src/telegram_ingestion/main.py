import asyncio
import logging
import sys
from pathlib import Path
from .client import TelegramIngestionClient
from .config import config

logging.basicConfig(
    level=getattr(logging, config.settings.log_level),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(config.project_root / 'logs' / 'telegram_ingestion.log')
    ]
)

logger = logging.getLogger(__name__)


async def main(mode: str = "poll"):
    (config.project_root / 'logs').mkdir(exist_ok=True)
    
    logger.info(f"Starting Telegram Ingestion in {mode} mode")
    logger.info(f"Monitoring {len(config.channels)} channels")
    
    client = TelegramIngestionClient()
    
    try:
        await client.start()
        
        if mode == "poll":
            await client.run_continuous()
        elif mode == "live":
            await client.run_live()
        elif mode == "once":
            await client.poll_all_channels()
        else:
            logger.error(f"Unknown mode: {mode}")
            return
    
    except KeyboardInterrupt:
        logger.info("Received interrupt signal")
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
    finally:
        await client.stop()
        logger.info("Telegram Ingestion stopped")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "poll"
    
    if mode not in ["poll", "live", "once"]:
        print(f"Usage: python -m src.telegram_ingestion.main [poll|live|once]")
        print(f"  poll - Continuous polling (default)")
        print(f"  live - Real-time event listener")
        print(f"  once - Single poll cycle")
        sys.exit(1)
    
    asyncio.run(main(mode))
