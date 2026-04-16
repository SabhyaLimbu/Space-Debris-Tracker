# backend/middleware.py

class COOPMiddleware:
    """Middleware to add Cross-Origin-Opener-Policy headers"""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response['Cross-Origin-Opener-Policy'] = 'same-origin-allow-popups'
        response['Cross-Origin-Embedder-Policy'] = 'unsafe-none'
        return response


class AllowGooglePopupMiddleware:
    """Middleware to allow Google OAuth popups"""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # Allow Google OAuth popups
        if 'google' in request.path.lower() or 'auth' in request.path.lower():
            response['Cross-Origin-Opener-Policy'] = 'same-origin-allow-popups'
        
        return response