def test_user_summary_not_found(client):
    res = client.get("/users/nobody/summary")
    assert res.status_code == 404


def test_user_summary(client):
    client.post("/events", json={"user_id": "u1", "type": "login"})
    client.post("/events", json={"user_id": "u1", "type": "transaction"})
    client.post("/events", json={"user_id": "u1", "type": "login"})

    res = client.get("/users/u1/summary")
    assert res.status_code == 200
    data = res.json()
    assert data["user_id"] == "u1"
    assert data["total_events"] == 3
    assert data["first_event_at"] is not None
    assert data["last_event_at"] is not None

    breakdown = {b["type"]: b["count"] for b in data["breakdown"]}
    assert breakdown["login"] == 2
    assert breakdown["transaction"] == 1


def test_user_summary_isolates_users(client):
    client.post("/events", json={"user_id": "alice", "type": "login"})
    client.post("/events", json={"user_id": "bob", "type": "signup"})

    res = client.get("/users/alice/summary")
    assert res.json()["total_events"] == 1
