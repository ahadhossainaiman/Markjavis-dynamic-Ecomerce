"""Make build.zip (dist + .wix) and source.zip (project without node_modules/dist/.wix/.astro/.agents/.env*) for UploadHeadlessWebsiteFiles."""
import zipfile, pathlib as P
X = ('node_modules', 'dist', '.wix', '.astro', '.agents')
SKIP = ('project.zip', 'build.zip', 'source.zip', 'npm-install.log')
b = zipfile.ZipFile('build.zip', 'w', zipfile.ZIP_DEFLATED)
for root in ('dist', '.wix'):
    for p in P.Path(root).rglob('*'):
        if p.is_file(): b.write(p, p.as_posix())
b.close()
s = zipfile.ZipFile('source.zip', 'w', zipfile.ZIP_DEFLATED)
for p in P.Path('.').rglob('*'):
    if p.is_file() and p.parts[0] not in X and not p.name.startswith('.env') and p.name not in SKIP and not p.name.startswith('pes-import-data'):
        s.write(p, p.as_posix())
s.close()
print(P.Path('build.zip').stat().st_size, P.Path('source.zip').stat().st_size)
