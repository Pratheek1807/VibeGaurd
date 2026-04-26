from typing import Optional
from urllib.parse import urlparse
from playwright.sync_api import Page

class ScannerContext:
    """
    Singleton class to hold global scanner context, including the current page object.
    This allows tools to access the current page without explicitly passing it as a parameter.
    """

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ScannerContext, cls).__new__(cls)
            cls._instance._current_page = None
            cls._instance._target_url = None
        return cls._instance

    @property
    def current_page(self) -> Optional[Page]:
        """Get the current page."""
        return self._current_page

    @current_page.setter
    def current_page(self, page: Page) -> None:
        """Set the current page."""
        self._current_page = page

    @property
    def target_url(self) -> Optional[str]:
        return self._target_url

    @target_url.setter
    def target_url(self, url: str) -> None:
        self._target_url = url

    def is_allowed_url(self, url: str) -> bool:
        """Return True if url stays within the target's domain."""
        if not self._target_url:
            return True
        try:
            target_host = urlparse(self._target_url).netloc
            nav_host = urlparse(url).netloc
            # Allow same host or empty host (relative URL)
            return not nav_host or nav_host == target_host
        except Exception:
            return True

# Create a global instance
scanner_context = ScannerContext()