"""Read-only checks for Luminari's production release. Invalid POST never sends email."""
import gzip
import json
import sys
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import urljoin
from urllib.request import HTTPRedirectHandler, Request, build_opener
from xml.etree import ElementTree

ORIGIN = 'https://luminaricollective.com'


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read(url, expected=200, **options):
    try:
        response = build_opener(Direct).open(Request(url, **options), timeout=20)
    except HTTPError as error:
        response = error
    with response:
        require(response.status == expected, f'{url} returned {response.status}, expected {expected}')
        return response.headers, response.read()


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = None
        self.assets = []
        self.h1s = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical = a.get('href')
        if tag == 'script' and a.get('src'):
            self.assets.append(a['src'])
        self.h1s += int(tag == 'h1')


def main():
    alternates = (
        'http://www.luminarimarketing.com/services',
        'https://www.luminarimarketing.com/services',
        'http://luminarimarketing.com/services',
        'https://luminarimarketing.com/services',
        'http://www.luminaricollective.com/services',
        'https://www.luminaricollective.com/services',
        'http://luminaricollective.com/services',
    )
    for alternate in alternates:
        headers, _ = read(alternate, 308)
        require(headers.get('Location') == ORIGIN + '/services', f'Incorrect redirect from {alternate}')
    _, sitemap = read(ORIGIN + '/sitemap.xml')
    urls = [e.text for e in ElementTree.fromstring(sitemap).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    require(len(set(urls)) >= 10, 'Missing indexable routes from sitemap')
    assets = set()
    for url in urls:
        require(isinstance(url, str) and url.startswith(ORIGIN + '/'), 'Foreign or invalid sitemap origin')
        headers, body = read(url, headers={'Accept-Encoding': 'gzip'})
        require(headers.get('Content-Encoding') == 'gzip', f'Missing compression on {url}')
        page = Page()
        page.feed(gzip.decompress(body).decode())
        require(page.h1s == 1 and page.canonical == url, f'Heading/canonical mismatch on {url}')
        require('max-age=' in headers.get('Strict-Transport-Security', '') and
                "frame-ancestors 'none'" in headers.get('Content-Security-Policy', '') and
                headers.get('X-Content-Type-Options') == 'nosniff', f'Missing security headers on {url}')
        for src in page.assets:
            assets.add(urljoin(url, src))
    require(assets, 'Missing JavaScript bundle')
    for asset in assets:
        require(asset.startswith(ORIGIN + '/assets/'), 'Unexpected JS origin')
        headers, _ = read(asset)
        require('immutable' in headers.get('Cache-Control', ''), f'Missing cache policy on {asset}')
    _, robots = read(ORIGIN + '/robots.txt')
    require(ORIGIN + '/sitemap.xml' in robots.decode(), 'Missing sitemap directive')
    _, body = read(ORIGIN + '/unpublished-smoke-probe-b24a', 404)
    require(b'<h1' in body.lower(), 'Unbranded 404')
    headers, _ = read(ORIGIN + '/api/enquiry.php', 405)
    require(headers.get('Allow') == 'POST', 'PHP endpoint did not advertise POST')
    _, body = read(ORIGIN + '/api/enquiry.php', 422, method='POST', data=b'{}',
                   headers={'Content-Type': 'application/json', 'Origin': ORIGIN})
    require(isinstance(json.loads(body), dict), 'Invalid form error response')
    print(f'Passed production checks for {len(urls)} routes, {len(assets)} bundles, redirects, 404 and enquiry validation.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, RuntimeError) as error:
        sys.exit(str(error))
