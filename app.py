from flask import Flask, render_template

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/auth')
def auth():
    return render_template('auth.html')

@app.route('/bounty')
def bounty():
    return render_template('bounty.html')

if __name__ == '__main__':
    app.run(debug=True)