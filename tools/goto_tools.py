from typing import Dict, Any

from tools.browser_tools_impl import goto as goto_impl
from core.scanner_context import scanner_context
from utils.logger import get_logger

def goto(url: str) -> Dict[str, Any]:
    """
    Navigate to a URL.

    Args:
        url: URL to navigate to

    Returns:
        Result dictionary with page content
    """
    logger = get_logger()

    # Block navigation that leaves the target domain
    if not scanner_context.is_allowed_url(url):
        logger.warning(f"Blocked off-domain navigation to {url} (outside target scope)")
        return {
            "action": "goto",
            "url": url,
            "success": False,
            "error": "Navigation blocked: URL is outside the target domain scope"
        }

    current_page = scanner_context.current_page

    if current_page is None:
        error_msg = "No page object available. Please make sure the browser is initialized."
        logger.error(error_msg)
        return {
            "action": "goto",
            "url": url,
            "success": False,
            "error": error_msg
        }

    return goto_impl(current_page, url)