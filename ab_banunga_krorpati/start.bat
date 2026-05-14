@echo off
echo ============================================
echo  Casino Winner Predictor
echo ============================================
cd /d "%~dp0"
echo Installing dependencies...
pip install -r requirements.txt -q
echo.
echo Starting server on http://localhost:8000
echo API docs: http://localhost:8000/docs
echo.
python -m uvicorn src.main:app --host 0.0.0.0 --port 9000 --reload
