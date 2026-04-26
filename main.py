#!/usr/bin/env python3

import argparse
import os
import re
import sys
from datetime import datetime

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # python-dotenv not installed; rely on shell environment variables

from core.coordinator import SwarmCoordinator
from utils.logger import setup_logger
from utils.config import load_config

def parse_arguments():
    parser = argparse.ArgumentParser(description="VibePenTester - Advanced AI Security Testing Agent")
    parser.add_argument("--url", type=str, required=True, help="Target URL to scan")
    parser.add_argument("--model", type=str, default="gpt-4o", help="LLM model to use")
    parser.add_argument("--provider", type=str, default="openai", choices=["openai", "anthropic", "ollama", "groq", "gemini"], help="LLM provider")
    parser.add_argument("--scope", type=str, default="url", choices=["url", "domain", "subdomain"], help="Scan scope")
    parser.add_argument("--output", type=str, default="reports", help="Output directory for reports")
    parser.add_argument("--verbose", action="store_true", help="Enable verbose logging")
    parser.add_argument("--ollama-url", type=str, default="http://localhost:11434", help="Ollama server URL (used only with --provider=ollama)")
    return parser.parse_args()

def main():
    args = parse_arguments()
    
    # Configure logging - always use DEBUG for now
    log_level = "DEBUG"  # Force debug logging
    logger = setup_logger(log_level)
    logger.info(f"Starting VibePenTester scan of {args.url}")
    
    # Load configuration
    config = load_config()
    
    # Set Ollama URL in environment if using Ollama provider
    if args.provider == "ollama":
        os.environ["OLLAMA_BASE_URL"] = args.ollama_url
        logger.info(f"Using Ollama server at {args.ollama_url}")
        if args.model == "gpt-4o":
            default_ollama_model = config.get("llm", {}).get("ollama", {}).get("default_model", "llama3")
            logger.info(f"No specific model provided for Ollama, using default: {default_ollama_model}")
            args.model = default_ollama_model
    elif args.provider == "groq":
        if args.model == "gpt-4o":
            default_groq_model = config.get("llm", {}).get("groq", {}).get("default_model", "llama-3.3-70b-versatile")
            logger.info(f"No specific model provided for Groq, using default: {default_groq_model}")
            args.model = default_groq_model
    elif args.provider == "gemini":
        if args.model == "gpt-4o":
            default_gemini_model = config.get("llm", {}).get("gemini", {}).get("default_model", "gemini-2.0-flash")
            logger.info(f"No specific model provided for Gemini, using default: {default_gemini_model}")
            args.model = default_gemini_model
    
    # Prepare output directory
    # If the output directory already exists (created by scan_controller), use it directly
    if os.path.isdir(args.output):
        output_dir = args.output
    else:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        # Sanitize URL: replace all non-alphanumeric chars (except _ and -) with _
        safe_url = re.sub(r'[^a-zA-Z0-9_\-]', '_', args.url)
        # Collapse multiple underscores and trim length for Windows path limits
        safe_url = re.sub(r'_+', '_', safe_url).strip('_')[:80]
        output_dir = os.path.join(args.output, f"{safe_url}_{timestamp}")
    
    os.makedirs(output_dir, exist_ok=True)
    
    # Initialize and run swarm coordinator
    coordinator = SwarmCoordinator(
        url=args.url,
        model=args.model,
        provider=args.provider,
        scope=args.scope,
        output_dir=output_dir,
        config=config
    )
    
    try:
        results = coordinator.run()
        logger.info(f"Scan completed. Results saved to {output_dir}")
        return 0
    except Exception as e:
        logger.error(f"Scan failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
