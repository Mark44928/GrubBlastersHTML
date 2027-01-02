# Grub Blasters — dev tasks (Termux-first, no dependencies)
REPO       ?= Mark44928/GrubBlastersHTML
URL        ?= https://mark44928.github.io/GrubBlastersHTML/
PORT       ?= 8080
BUILD_WAIT ?= 45
TMPDIR     ?= $(shell if [ -n "$$TERMUX_VERSION" ]; then echo "/data/data/com.termux/files/usr/tmp"; else echo "/tmp"; fi)
GBJS       := $(TMPDIR)/gb.js
JSFILES    := js/qrcode.js js/core.js js/audio.js js/world.js js/replay.js js/worms.js js/weapons.js js/control.js js/render.js js/input.js js/boot.js

# Termux has no /bin/sh; use $PREFIX/bin/sh when PREFIX is present.
ifneq ($(wildcard $(PREFIX)/bin/sh),)
SHELL := $(PREFIX)/bin/sh
endif

.DEFAULT_GOAL := help
.PHONY: help check syntax size sync-size serve open status verify publish clean

help:
	@echo "Grub Blasters targets:"
	@echo "  make check                syntax check + README size/weapon-table sync"
	@echo "  make syntax               JS syntax check only"
	@echo "  make size                 report file size vs README"
	@echo "  make sync-size            update README 'About N KB'"
	@echo "  make serve [PORT=8080]    local preview server"
	@echo "  make open                 open the live game"
	@echo "  make status               Pages build + live HTTP status"
	@echo "  make verify               wait $(BUILD_WAIT)s, then status"
	@echo "  make publish MSG=\"...\"     check, commit, push, verify"
	@echo "  make clean                remove temp files"

$(GBJS): $(JSFILES)
	@mkdir -p "$(TMPDIR)"
	@node -e "const fs=require('fs');fs.writeFileSync('$(GBJS)',['js/qrcode.js','js/core.js','js/audio.js','js/world.js','js/replay.js','js/worms.js','js/weapons.js','js/control.js','js/render.js','js/input.js','js/boot.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'))"
	@for f in $(JSFILES); do node --check "$$f" || exit 1; done

syntax: $(GBJS)
	@node --check "$(GBJS)"
	@node --check sw.js
	@echo "SYNTAX OK"

size:
	@cat index.html style.css $(JSFILES) | wc -c | awk '{printf "game total: %d bytes (%.1f KB)\n", $$1, $$1/1024}'
	@wc -c < index.html | awk '{printf "index.html: %d bytes (shell)\n", $$1}'
	@awk '/About [0-9]+ KB/{print "README:     " $$0}' README.md

check: syntax
	@node tests/test_daily.mjs
	@node tests/test_maps.mjs
	@node tests/test_ui.mjs
	@node tests/test_weapon_quirks.mjs
	@node tests/test_share_code.mjs
	@node tests/test_ip_terms.mjs
	@node tests/test_gif.mjs
	@node tests/test_qr.mjs
	@node tests/test_scheme_migration.mjs
	@node tests/test_settings_lock.mjs
	@node tests/test_megagrub.mjs
	@node tests/test_split.mjs
	@node tests/test_quirks.mjs
	@sz=$$(cat index.html style.css $(JSFILES) | wc -c | awk '{printf "%.0f", $$1/1024}'); rm=$$(grep -o 'About [0-9]* KB' README.md | grep -o '[0-9]*'); if [ "$$sz" != "$$rm" ]; then echo "SIZE MISMATCH: game is ~$$sz KB, README says ~$$rm KB - run 'make sync-size'"; exit 1; fi; echo "SIZE SYNC OK (~$$sz KB)"
	@wep=$$(sed -n "s/^const WEP=\(.*\);$$/\1/p" js/core.js | grep -oE "id:'[a-z]+'" js/core.js | wc -l | tr -d ' '); rows=$$(awk '/^\| --- \| --- \| --- \|$$/{inw=1;next} inw&&/^\| /{c++} inw&&/^$$/{inw=0} END{print c}' README.md); if [ "$$wep" != "$$rows" ]; then echo "WEAPON TABLE DRIFT: index.html has $$wep weapons, README table has $$rows rows"; exit 1; fi; echo "WEAPONS OK ($$wep)"

weapons:
	@wep=$$(sed -n "s/^const WEP=\(.*\);$$/\1/p" js/core.js | grep -oE "id:'[a-z]+'" | wc -l | tr -d ' '); rows=$$(awk '/^\| --- \| --- \| --- \|$$/{inw=1;next} inw&&/^\| /{c++} inw&&/^$$/{inw=0} END{print c}' README.md); echo "index.html weapons: $$wep / README table rows: $$rows"

sync-size:
	@sz=$$(cat index.html style.css $(JSFILES) | wc -c | awk '{printf "%.0f", $$1/1024}'); awk -v kb="$$sz" '{sub(/About [0-9]+ KB/, "About " kb " KB")}1' README.md > "$(TMPDIR)/README.tmp" && mv "$(TMPDIR)/README.tmp" README.md; echo "README updated: About $$sz KB"

serve:
	@echo "Serving at http://localhost:$(PORT)/  (Ctrl-C stops)"
	@python3 -m http.server $(PORT)

open:
	@command -v termux-open >/dev/null 2>&1 && termux-open "$(URL)" || echo "$(URL)"

status:
	@gh api repos/$(REPO)/pages/builds/latest --jq '{status, error}'
	@curl -s -o /dev/null -w "live: %{http_code}\n" "$(URL)"

verify:
	@echo "Waiting $(BUILD_WAIT)s for GitHub Pages..."
	@sleep $(BUILD_WAIT)
	@$(MAKE) status --no-print-directory

publish: check
	@test -n "$(MSG)" || { echo 'usage: make publish MSG="commit message"'; exit 1; }
	git add -A
	git commit -m "$(MSG)"
	git push
	@$(MAKE) verify --no-print-directory

clean:
	@rm -f "$(GBJS)" "$(TMPDIR)/README.tmp"
