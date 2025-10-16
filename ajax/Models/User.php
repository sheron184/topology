<?php
require_once 'BaseModel.php';

class User extends BaseModel
{
    protected string $table = 'contact';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
