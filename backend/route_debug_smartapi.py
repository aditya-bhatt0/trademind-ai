"""Temporary helper to print Flask routes containing smartapi.

Run from repository root:
  python -c "import route_debug_smartapi as r; r.main()"

This does not modify the running server.
"""

def main():
    try:
        # Ensure backend package-style imports work
        import sys
        from pathlib import Path
        root = Path(__file__).resolve().parent
        sys.path.insert(0, str(root))

        import app as flask_app

        routes = [str(r.rule) for r in flask_app.app.url_map.iter_rules()]
        smart_routes = [r for r in routes if 'smartapi' in r.lower()]
        print('SMARTAPI ROUTES FOUND:', smart_routes)
        print('ALL MATCHING RULES:')
        for r in flask_app.app.url_map.iter_rules():
            if 'smartapi' in str(r.rule).lower():
                print('[ROUTES]', r, flush=True)
    except Exception as e:
        import traceback
        print('route_debug_smartapi FAILED:', e)
        print(traceback.format_exc())

if __name__ == '__main__':
    main()

