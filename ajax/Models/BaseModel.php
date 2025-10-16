<?php

require_once '/usr/share/centreon/www/class/centreonDB.class.php';
require_once './Includes/Arr.php';

abstract class BaseModel
{
    protected string $table;
    private $props = [];
    public static ?CentreonDB $db = null;

    public function __construct($db = null)
    {
        if (self::$db === null && $db === null) {
            self::$db = new CentreonDB();
        } else {
            self::$db = new CentreonDB($db);
        }
    }
    public function __set($name, $value)
    {
        $this->props[$name] = $value;
    }
    public function __call($name, $arguments)
    {
        if (count($arguments) === 1) {
            $this->props[$name] = $arguments[0];
        }
        return $this;
    }

    public function __get($name)
    {
        return $this->props[$name] ?? null;
    }
    public function create()
    {
        $columns = implode(',', array_keys($this->props));
        $placeholders = implode(',', array_fill(0, count($this->props), '?'));
        $values = array_values($this->props);

        $query = "INSERT INTO $this->table ($columns) VALUES ($placeholders)";
        $statement = self::$db->prepare($query);
        $resp = self::$db->execute($statement, $values);

        $this->id = self::$db->lastInsertId();
        return $this;
    }
    public function update()
    {
        if (!isset($this->props['id'])) {
            throw new InvalidArgumentException('No id provided');
        }

        $data = $this->props;
        $id = $this->props['id'];
        unset($data['id']);

        $setExpressions = [];
        $values = [];

        foreach ($data as $column => $value) {
            $setExpressions[] = "$column = ?";
            $values[] = $value;
        }

        $setClause = implode(', ', $setExpressions);
        $values[] = $id;

        $query = "UPDATE $this->table SET $setClause WHERE id = ?";
        $statement = self::$db->prepare($query);
        $resp = self::$db->execute($statement, $values);

        return $this;
    }
    public function getAll(): Arr
    {
        $query = "SELECT * FROM $this->table";
        $statement = self::$db->query($query);
        $data = $statement->fetchAll();
        $arr = new Arr();
        foreach ($data as $row) {
            $instance = new static();
            foreach ($row as $prop => $value) {
                $instance->{$prop} = $value;
            }
            $arr->push(value: $instance);
        }
        return $arr;
    }
    public function find($args): Arr
    {
        $query = "SELECT * FROM $this->table";
        $query .= " WHERE $args[0] = '$args[1]'";
        $data = self::$db->query($query)->fetchAll();
        $arr = new Arr();
        foreach ($data as $row) {
            $instance = new static();
            foreach ($row as $prop => $value) {
                $instance->{$prop} = $value;
            }
            $arr->push(value: $instance);
        }
        return $arr;
    }
    public function toArray(): array
    {
        return $this->props;
    }
    public function delete($args)
    {
        $query = "DELETE FROM $this->table WHERE $args[0] = ?";
        $statement = self::$db->prepare($query);
        $resp = self::$db->execute($statement, [$args[1]]);

        return $this;
    }

}