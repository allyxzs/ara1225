.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1225 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1225 demo

grafico:
	./bin/ara1225 grafico > assets/grafico.svg

serve:
	./bin/ara1225 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1225 grafico > /tmp/ara1225-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1225-grafico-check.svg
	./bin/ara1225 demo > /dev/null
	./bin/ara1225 analyze exemplo/ordens.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
