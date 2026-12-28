from fastapi import FastAPI

app = FastAPI()


@app.get("/{num}")
def root(num: int):
    result = []
    for i in range(1, 11):
        result.append(f"{num} x {i} = {num * i}")
    return result
