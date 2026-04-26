"""Settings routes — persists API keys to .env file."""

import os
import re
import logging
from flask import Blueprint, request, jsonify

from web_api.helpers.response_formatter import success_response, error_response
from web_api.middleware.error_handler import handle_errors

logger = logging.getLogger('web_api')

ENV_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), '.env')

ALLOWED_KEYS = {'GEMINI_API_KEY', 'GROQ_API_KEY'}


def _update_env_file(updates: dict) -> None:
    """Write or update key=value lines in .env without touching other lines."""
    lines = []
    if os.path.exists(ENV_PATH):
        with open(ENV_PATH, 'r') as f:
            lines = f.readlines()

    written = set()
    new_lines = []
    for line in lines:
        match = re.match(r'^([A-Z_]+)\s*=', line)
        if match and match.group(1) in updates:
            key = match.group(1)
            new_lines.append(f'{key}={updates[key]}\n')
            written.add(key)
        else:
            new_lines.append(line)

    for key, value in updates.items():
        if key not in written:
            new_lines.append(f'{key}={value}\n')

    with open(ENV_PATH, 'w') as f:
        f.writelines(new_lines)


def register_routes(app):
    """Register settings routes with the Flask app."""

    bp = Blueprint('settings', __name__, url_prefix='/api/settings')

    @bp.route('/save-keys', methods=['POST'])
    @handle_errors
    def save_keys():
        data = request.get_json(silent=True) or {}
        keys = data.get('keys', {})

        if not isinstance(keys, dict):
            return error_response('keys must be an object', 400)

        updates = {}
        for provider, value in keys.items():
            env_key = f'{provider.upper()}_API_KEY'
            if env_key not in ALLOWED_KEYS:
                continue
            if value and isinstance(value, str):
                updates[env_key] = value.strip()

        if not updates:
            return error_response('No valid keys provided', 400)

        _update_env_file(updates)

        # Reload env so the current process benefits immediately
        try:
            from dotenv import load_dotenv
            load_dotenv(ENV_PATH, override=True)
        except ImportError:
            pass

        logger.info(f"Saved API keys to .env: {list(updates.keys())}")
        return success_response({'saved': list(updates.keys())})

    app.register_blueprint(bp)
